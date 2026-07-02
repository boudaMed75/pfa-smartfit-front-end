/**
 * PoseAnalyzer.jsx — Moteur d'analyse de posture production-ready
 *
 * Architecture :
 *  React Native (Expo) ←──postMessage──→ WebView (MediaPipe + moteur JS)
 *
 * Améliorations vs version précédente :
 *  ✓ Analyse bilatérale (gauche + droite, moyenne pondérée par confiance)
 *  ✓ Thresholds adaptatifs normalisés sur bodyScale
 *  ✓ Analyse 3D (axe z MediaPipe inclus dans les angles)
 *  ✓ Temporal analysis (velocity, acceleration, phase detection)
 *  ✓ Confidence scoring par frame
 *  ✓ Rep counting robuste : hysteresis + debounce + temporal validation
 *  ✓ Détection erreurs avancées (knee valgus, trunk angle, asymétrie)
 *  ✓ Réduction bridge traffic : throttle postMessage à 10 fps max
 *  ✓ HUD CSS-only performant (pas de re-render JS coûteux)
 *  ✓ Auto-classification avec stabilisation 8 frames
 */

import { Colors } from "@/constants/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { WebView } from "react-native-webview";
import { getExerciseById } from "../../services/exerciseDbApi";
import { rules as ALL_RULES_REGISTRY, autoClassifyJS, getRules } from "../../utils/exerciseMapper";
import * as ImagePicker from "expo-image-picker";

// ─────────────────────────────────────────────────────────────
// COMPOSANT
// ─────────────────────────────────────────────────────────────
export default function PoseAnalyzer({ exerciseId }) {
  const router = useRouter();
  const webviewRef = useRef(null);
  const lastUpdateRef = useRef(0);

  const [exercise, setExercise] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [rules, setRules]       = useState(null);

  // Données live reçues depuis la WebView (throttlées à ~10fps côté WebView)
  const [liveData, setLiveData] = useState({
    reps: 0, angle: 0, score: 100,
    errors: [], state: "UP", confidence: 1,
    velocity: 0, asymmetry: 0,
  });

  useEffect(() => { 
    (async () => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Camera permission denied');
      }
      load(); 
    })();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      if (exerciseId) {
        const data = await getExerciseById(exerciseId);
        setExercise(data);
        setRules(getRules(data?.name));
      } else {
        setExercise(null);
        setRules(null);
      }
    } catch (err) {
      console.error("PoseAnalyzer load error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ──────────────────────────────────────────────────────────
  // GÉNÉRATION HTML — moteur complet injecté en string template
  // ──────────────────────────────────────────────────────────
  const buildHtml = (rulesObj) => `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>
/* ── Reset & base ─────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body   { overflow: hidden; background: #000; font-family: -apple-system, 'SF Pro Display', sans-serif; }
video  { display: none; }
canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; object-fit: cover; }

/* ── HUD top ─────────────────────────────────── */
#hud {
  position: fixed; top: 0; left: 0; right: 0; z-index: 10;
  display: flex; gap: 8px; padding: 48px 16px 16px;
  background: linear-gradient(to bottom, rgba(0,0,0,.7) 0%, transparent 100%);
  pointer-events: none;
}
.hud-card {
  flex: 1; text-align: center;
  background: rgba(255,255,255,.1);
  border: 1px solid rgba(255,255,255,.18);
  border-radius: 14px; padding: 8px 4px;
  backdrop-filter: blur(8px);
}
.hud-val { font-size: 20px; font-weight: 800; color: #fff; line-height: 1; }
.hud-lbl { font-size: 9px; color: rgba(255,255,255,.55); text-transform: uppercase; letter-spacing: .8px; margin-top: 3px; }

/* score couleurs */
.c-green  { color: #34d399; }
.c-yellow { color: #fbbf24; }
.c-red    { color: #f87171; }

/* ── Confidence bar ──────────────────────────── */
#conf-bar-wrap {
  position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 20;
  background: rgba(255,255,255,.15);
}
#conf-bar {
  height: 100%; width: 100%; background: #34d399;
  transition: width .15s ease, background .3s;
}

/* ── Velocity indicator ─────────────────────── */
#velocity-wrap {
  position: fixed; right: 16px; top: 50%; transform: translateY(-50%);
  width: 6px; height: 120px; background: rgba(255,255,255,.1);
  border-radius: 3px; overflow: hidden; z-index: 10;
  pointer-events: none;
}
#velocity-bar {
  position: absolute; bottom: 0; left: 0; right: 0;
  background: #60a5fa; border-radius: 3px;
  transition: height .1s linear;
}

/* ── Error pills ─────────────────────────────── */
#errors {
  position: fixed; bottom: 32px; left: 0; right: 0; z-index: 10;
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  pointer-events: none;
}
.err-pill {
  background: rgba(239,68,68,.85);
  border-radius: 20px; padding: 5px 18px;
  font-size: 13px; font-weight: 600; color: #fff;
  animation: fadeUp .2s ease;
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: none; }
}

/* ── Rep flash ───────────────────────────────── */
#rep-flash {
  position: fixed; inset: 0; pointer-events: none; z-index: 5;
  background: rgba(52,211,153,.0);
  transition: background .05s;
}
</style>
</head>
<body>

<video id="video" autoplay playsinline></video>
<canvas id="canvas"></canvas>

<!-- Confidence bar (top) -->
<div id="conf-bar-wrap"><div id="conf-bar"></div></div>

<!-- HUD -->
<div id="hud">
  <div class="hud-card">
    <div class="hud-val" id="h-reps">0</div>
    <div class="hud-lbl">Reps</div>
  </div>
  <div class="hud-card">
    <div class="hud-val" id="h-angle">—</div>
    <div class="hud-lbl">Angle</div>
  </div>
  <div class="hud-card">
    <div class="hud-val c-green" id="h-score">100</div>
    <div class="hud-lbl">Score</div>
  </div>
  <div class="hud-card">
    <div class="hud-val" id="h-state">—</div>
    <div class="hud-lbl">Phase</div>
  </div>
  <div class="hud-card" id="h-exercise-card" style="display:none">
    <div class="hud-val" id="h-exercise" style="font-size:12px">—</div>
    <div class="hud-lbl">Détecté</div>
  </div>
</div>

<!-- Velocity bar -->
<div id="velocity-wrap"><div id="velocity-bar" style="height:0%"></div></div>

<!-- Errors -->
<div id="errors"></div>

<!-- Rep flash overlay -->
<div id="rep-flash"></div>

<!-- MediaPipe -->
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"></script>

<script>
'use strict';

// ════════════════════════════════════════════════════════════
// 0. INJECTION DES RÈGLES DEPUIS REACT NATIVE
// ════════════════════════════════════════════════════════════
const INJECTED_RULES = ${JSON.stringify(rulesObj)};  // null = mode auto-classify
const ALL_RULES = ${JSON.stringify(ALL_RULES_REGISTRY)};

// ════════════════════════════════════════════════════════════
// 1. AUTO-CLASSIFICATION (injecté depuis exerciseMapper.js)
// ════════════════════════════════════════════════════════════
${autoClassifyJS}

// ════════════════════════════════════════════════════════════
// 2. GÉOMÉTRIE 2D / 3D
// ════════════════════════════════════════════════════════════

/** Angle A-B-C en degrés, B = sommet. Optionnellement 3D (z MediaPipe). */
function calcAngle(A, B, C, use3D = false) {
  const az = use3D ? (A.z || 0) : 0;
  const bz = use3D ? (B.z || 0) : 0;
  const cz = use3D ? (C.z || 0) : 0;
  const ab = { x: A.x - B.x, y: A.y - B.y, z: az - bz };
  const cb = { x: C.x - B.x, y: C.y - B.y, z: cz - bz };
  const dot  = ab.x*cb.x + ab.y*cb.y + ab.z*cb.z;
  const mag1 = Math.hypot(ab.x, ab.y, ab.z);
  const mag2 = Math.hypot(cb.x, cb.y, cb.z);
  if (!mag1 || !mag2) return 0;
  return Math.acos(Math.max(-1, Math.min(1, dot / (mag1 * mag2)))) * 180 / Math.PI;
}

function dist2D(A, B) { return Math.hypot(A.x - B.x, A.y - B.y); }

// ════════════════════════════════════════════════════════════
// 3. VISIBILITÉ & CONFIANCE
// ════════════════════════════════════════════════════════════

const VIS_THRESHOLD = 0.65;

function isVis(pt, t = VIS_THRESHOLD) {
  return !!pt && (pt.visibility === undefined || pt.visibility >= t);
}

// Persistance des landmarks lors de brèves occlusions (dead reckoning)
const landmarkHistory = {};
const MAX_OCCLUSION_FRAMES = 10;
const DECAY_FACTOR = 0.85;

function processLandmarksWithPersistence(lm) {
  if (!lm) return null;
  const persistentLm = [];
  for (let i = 0; i < lm.length; i++) {
    const pt = lm[i];
    if (pt && (pt.visibility === undefined || pt.visibility >= VIS_THRESHOLD)) {
      landmarkHistory[i] = {
        x: pt.x,
        y: pt.y,
        z: pt.z,
        visibility: pt.visibility ?? 1,
        framesSinceVisible: 0
      };
    } else {
      if (landmarkHistory[i] && landmarkHistory[i].framesSinceVisible < MAX_OCCLUSION_FRAMES) {
        landmarkHistory[i].framesSinceVisible++;
        landmarkHistory[i].visibility *= DECAY_FACTOR;
      } else {
        landmarkHistory[i] = pt ? { ...pt, framesSinceVisible: 999 } : null;
      }
    }
    persistentLm.push(landmarkHistory[i] ? {
      x: landmarkHistory[i].x,
      y: landmarkHistory[i].y,
      z: landmarkHistory[i].z,
      visibility: landmarkHistory[i].visibility
    } : null);
  }
  return persistentLm;
}

/** Score de confiance [0,1] sur un tableau d'indices */
function confidence(lm, indices) {
  if (!indices || !indices.length) return 0;
  return indices.reduce((s, i) => s + (lm[i]?.visibility ?? 0), 0) / indices.length;
}

// ════════════════════════════════════════════════════════════
// 4. NORMALISATION CORPS (bodyScale)
// ════════════════════════════════════════════════════════════

/**
 * Hauteur épaule→cheville dans l'espace image [0,1].
 * Utilisée pour normaliser tous les seuils (indépendant de la distance caméra).
 */
function bodyScale(lm) {
  const ls = lm[11], rs = lm[12], la = lm[27], ra = lm[28];
  const lok = isVis(ls) && isVis(la);
  const rok = isVis(rs) && isVis(ra);
  if (lok && rok) return (dist2D(ls, la) + dist2D(rs, ra)) / 2;
  if (lok) return dist2D(ls, la);
  if (rok) return dist2D(rs, ra);
  return 1;
}

// ════════════════════════════════════════════════════════════
// 5. ANALYSE BILATÉRALE
// ════════════════════════════════════════════════════════════

/**
 * Angle bilatéral : moyenne gauche/droite ou min/max, pondéré par visibilité.
 */
function bilateralAngle(lm, lPts, rPts, use3D = false, aggregation = 'avg') {
  const [la, lb, lc] = lPts.map(i => lm[i]);
  const [ra, rb, rc] = rPts.map(i => lm[i]);
  const lok = [la, lb, lc].every(p => isVis(p));
  const rok = [ra, rb, rc].every(p => isVis(p));
  const lConf = confidence(lm, lPts);
  const rConf = confidence(lm, rPts);

  if (lok && rok) {
    const la_ = calcAngle(la, lb, lc, use3D);
    const ra_ = calcAngle(ra, rb, rc, use3D);
    let finalAngle;
    if (aggregation === 'min') {
      finalAngle = Math.min(la_, ra_);
    } else if (aggregation === 'max') {
      finalAngle = Math.max(la_, ra_);
    } else {
      const wTotal = lConf + rConf;
      finalAngle = wTotal > 0 ? (la_ * lConf + ra_ * rConf) / wTotal : (la_ + ra_) / 2;
    }
    return { angle: finalAngle, leftAngle: la_, rightAngle: ra_, asymmetry: Math.abs(la_ - ra_), confidence: (lConf + rConf) / 2 };
  }
  if (lok) return { angle: calcAngle(la, lb, lc, use3D), asymmetry: 0, confidence: lConf };
  if (rok) return { angle: calcAngle(ra, rb, rc, use3D), asymmetry: 0, confidence: rConf };
  return { angle: null, asymmetry: 0, confidence: 0 };
}

// ════════════════════════════════════════════════════════════
// 6. TRUNK ANGLE & ASYMÉTRIE
// ════════════════════════════════════════════════════════════

function trunkAngle(lm) {
  const ls = lm[11], rs = lm[12], lh = lm[23], rh = lm[24];
  let dx = 0, dy = 0, n = 0;
  if (isVis(ls) && isVis(lh)) { dx += ls.x - lh.x; dy += ls.y - lh.y; n++; }
  if (isVis(rs) && isVis(rh)) { dx += rs.x - rh.x; dy += rs.y - rh.y; n++; }
  if (!n) return null;
  return Math.atan2(Math.abs(dx/n), Math.abs(dy/n)) * 180 / Math.PI;
}

function computeAsymmetry(lm) {
  const lh = lm[23], rh = lm[24], ls = lm[11], rs = lm[12];
  const hd = (isVis(lh) && isVis(rh)) ? Math.abs(lh.y - rh.y) : 0;
  const sd = (isVis(ls) && isVis(rs)) ? Math.abs(ls.y - rs.y) : 0;
  const scale = bodyScale(lm);
  return Math.min(100, Math.round(((hd + sd) / (2 * scale)) * 400));
}

// ════════════════════════════════════════════════════════════
// 7. DÉTECTION D'ERREURS AVANCÉES (adaptive thresholds)
// ════════════════════════════════════════════════════════════

function detectErrors(lm, exerciseKey, K) {
  const errs = [];
  if (!exerciseKey || !lm) return errs;

  const lS=lm[11], rS=lm[12], lH=lm[23], rH=lm[24], lK=lm[25], rK=lm[26], lA=lm[27], rA=lm[28], lE=lm[13], rE=lm[14];

  // ── SQUAT ───────────────────────────────────────────────────
  if (exerciseKey === 'squat') {
    // Knee valgus (indépendant du miroir grâce aux ratios de distances)
    if (isVis(lK) && isVis(rK) && isVis(lA) && isVis(rA) && isVis(lH) && isVis(rH)) {
      const hipDist = dist2D(lH, rH);
      const kneeDist = dist2D(lK, rK);
      const ankleDist = dist2D(lA, rA);
      if (kneeDist < 0.75 * hipDist && kneeDist < 0.85 * ankleDist) {
        errs.push("⚠️ Genoux vers l'intérieur (knee valgus)");
      }
    }
    // Trunk lean
    const t = trunkAngle(lm);
    if (t !== null && t > 45) errs.push("⚠️ Dos trop penché en avant");
    // Hip alignment
    if (isVis(lH) && isVis(rH) && Math.abs(lH.y - rH.y) > 0.06 * K) {
      errs.push("⚠️ Hanches désalignées");
    }
    // Knee over toe (indépendant de la direction grâce au produit vectoriel de direction)
    if (isVis(lK) && isVis(lA) && isVis(lH)) {
      const kneeAnkleDiff = lK.x - lA.x;
      const hipAnkleDiff = lH.x - lA.x;
      if (Math.abs(kneeAnkleDiff) > 0.07 * K && (kneeAnkleDiff * hipAnkleDiff) < 0) {
        errs.push("⚠️ Genou trop en avant du pied");
      }
    }
  }

  // ── PUSH-UP ─────────────────────────────────────────────────
  if (exerciseKey === 'pushup') {
    if (isVis(lS) && isVis(lH) && isVis(lA)) {
      const mid = (lS.y + lA.y) / 2;
      if (lH.y > mid + 0.07 * K) errs.push("⚠️ Hanches affaissées — gainage");
      if (lH.y < mid - 0.07 * K) errs.push("⚠️ Hanches trop hautes");
    }
    if (isVis(lS) && isVis(rS) && Math.abs(lS.y - rS.y) > 0.05 * K) {
      errs.push("⚠️ Épaules désalignées");
    }
  }

  // ── LUNGES ──────────────────────────────────────────────────
  if (exerciseKey === 'lunges') {
    if (isVis(lK) && isVis(lA) && isVis(lH)) {
      const kneeAnkleDiff = lK.x - lA.x;
      const hipAnkleDiff = lH.x - lA.x;
      if (Math.abs(kneeAnkleDiff) > 0.07 * K && (kneeAnkleDiff * hipAnkleDiff) < 0) {
        errs.push("⚠️ Genou trop en avant du pied");
      }
    }
    if (isVis(lH) && isVis(rH) && Math.abs(lH.y - rH.y) > 0.07 * K) {
      errs.push("⚠️ Hanches désalignées");
    }
  }

  // ── DEADLIFT ────────────────────────────────────────────────
  if (exerciseKey === 'deadlift') {
    const t = trunkAngle(lm);
    if (t !== null && t > 65) errs.push("⚠️ Dos trop horizontal");
  }

  // ── PLANK ───────────────────────────────────────────────────
  if (exerciseKey === 'plank') {
    if (isVis(lS) && isVis(lH) && isVis(lA)) {
      const mid = (lS.y + lA.y) / 2;
      if (lH.y > mid + 0.06 * K) errs.push("⚠️ Hanches affaissées");
      if (lH.y < mid - 0.06 * K) errs.push("⚠️ Hanches trop hautes");
    }
  }

  // ── BICEP CURL ──────────────────────────────────────────────
  if (exerciseKey === 'bicepCurl') {
    if (isVis(lS) && isVis(lE) && isVis(lH)) {
      const elbDrift = calcAngle(lS, lE, lH);
      if (elbDrift > 35) errs.push("⚠️ Gardez le coude fixe au corps");
    }
  }

  // ── SHOULDER PRESS ──────────────────────────────────────────
  if (exerciseKey === 'shoulderPress') {
    const t = trunkAngle(lm);
    if (t !== null && t > 25) errs.push("⚠️ Ne cambrez pas trop le dos");
  }

  // ── HIP THRUST ──────────────────────────────────────────────
  if (exerciseKey === 'hipThrust') {
    if (state === "UP" && isVis(lS) && isVis(lH) && isVis(lK)) {
      const hipAng = calcAngle(lS, lH, lK);
      if (hipAng < 155) errs.push("⚠️ Poussez les hanches plus haut");
    }
  }

  // ── JUMPING JACK ────────────────────────────────────────────
  if (exerciseKey === 'jumpingJack') {
    if (state === "UP" && isVis(lS) && isVis(lE) && isVis(rS) && isVis(rE)) {
      if (lE.y > lS.y || rE.y > rS.y) {
        errs.push("⚠️ Levez les bras plus haut");
      }
    }
  }

  return errs;
}

// ════════════════════════════════════════════════════════════
// 8. ANALYSE TEMPORELLE (velocity, acceleration)
// ════════════════════════════════════════════════════════════

const ANGLE_HISTORY_SIZE = 10; // frames conservées pour l'analyse temporelle
const angleHistory  = [];      // { angle, t } — ring buffer
let lastAngle = null;

/**
 * Retourne { velocity, acceleration } en °/s et °/s².
 * velocity  > 0 = angle qui augmente (phase montée)
 * velocity  < 0 = angle qui diminue (phase descente)
 */
function temporalAnalysis(currentAngle, now) {
  angleHistory.push({ angle: currentAngle, t: now });
  if (angleHistory.length > ANGLE_HISTORY_SIZE) angleHistory.shift();

  if (angleHistory.length < 3) return { velocity: 0, acceleration: 0 };

  // Régression linéaire sur les N dernières frames pour la vitesse
  const n   = angleHistory.length;
  const dt  = (angleHistory[n-1].t - angleHistory[0].t) / 1000; // secondes
  if (dt <= 0) return { velocity: 0, acceleration: 0 };

  const velocity = (angleHistory[n-1].angle - angleHistory[0].angle) / dt;

  // Accélération : dérivée de la vitesse (2 fenêtres)
  const half     = Math.floor(n / 2);
  const dtH      = (angleHistory[half].t - angleHistory[0].t) / 1000;
  const v1       = dtH > 0 ? (angleHistory[half].angle - angleHistory[0].angle) / dtH : 0;
  const dt2      = (angleHistory[n-1].t - angleHistory[half].t) / 1000;
  const v2       = dt2 > 0 ? (angleHistory[n-1].angle - angleHistory[half].angle) / dt2 : 0;
  const totalDt  = (angleHistory[n-1].t - angleHistory[0].t) / 1000;
  const accel    = totalDt > 0 ? (v2 - v1) / totalDt : 0;

  return { velocity, acceleration: accel };
}

// ════════════════════════════════════════════════════════════
// 9. COMPTEUR DE REPS ROBUSTE
// ════════════════════════════════════════════════════════════

const DEBOUNCE_MS       = 350;   // délai minimum entre deux reps
const HYSTERESIS        = 5;     // °  — zone morte pour éviter l'oscillation UP↔DOWN
// Validation temporelle : la phase DOWN doit durer au moins X ms pour être réelle
const MIN_PHASE_MS      = 200;

let reps         = 0;
let state        = "UP";         // "UP" | "DOWN" | "TRANSITION"
let lastRepTime  = 0;
let phaseStart   = 0;            // timestamp entrée dans la phase DOWN

/**
 * Met à jour le compteur de reps avec hysteresis et validation temporelle.
 *
 * @param {number} ang          - angle lissé courant
 * @param {Object} activeRules  - règles de l'exercice
 * @param {number} now          - Date.now()
 * @returns {{ reps, state, repCompleted: boolean }}
 */
function updateRepCounter(ang, activeRules, now) {
  if (!activeRules || (!activeRules.downAngle && !activeRules.minAngle)) {
    return { reps, state, repCompleted: false };
  }

  let repCompleted = false;

  if (activeRules.downAngle && activeRules.upAngle) {
    // ── Dynamique UP/DOWN ────────────────────────────────────
    const downT = activeRules.downAngle;
    const upT   = activeRules.upAngle;

    if (state === "UP" && ang < downT - HYSTERESIS) {
      // Entrée en phase DOWN
      state      = "DOWN";
      phaseStart = now;
    } else if (state === "DOWN" && ang > upT + HYSTERESIS) {
      const phaseDuration = now - phaseStart;
      const timeSinceLast = now - lastRepTime;

      // Validation temporelle + debounce
      if (phaseDuration >= MIN_PHASE_MS && timeSinceLast >= DEBOUNCE_MS) {
        reps++;
        repCompleted = true;
        lastRepTime  = now;
      }
      state = "UP";
    }
  }
  // (isométrique plank : pas de rep counting, juste couleur verte/rouge)

  return { reps, state, repCompleted };
}

// ════════════════════════════════════════════════════════════
// 10. SCORE INTELLIGENT /100
// ════════════════════════════════════════════════════════════

// Fenêtre glissante pour le score (évite les pics)
const SCORE_WINDOW   = 20;
const scoreBuffer    = [];

/**
 * Score par frame basé sur :
 *  - déviation de l'angle par rapport à la zone idéale (-40 pts max)
 *  - erreurs de forme détectées            (-15 pts par erreur, max -45)
 *  - couleur rouge (angle hors zone)       (-10 pts)
 *  - confiance des landmarks              (penalise si <0.7)
 *  - asymétrie bilatérale                 (-1 pt par degré d'écart)
 */
function computeScore(ang, rules, errors, color, conf, asymmetry) {
  let s = 100;

  if (rules) {
    if (rules.downAngle && rules.upAngle) {
      const mid   = (rules.downAngle + rules.upAngle) / 2;
      const range = (rules.upAngle - rules.downAngle) / 2;
      const dev   = Math.max(0, Math.abs(ang - mid) - range * 0.3);
      s -= Math.min(40, (dev / range) * 40);
    }
    if (rules.minAngle && rules.maxAngle) {
      if (ang < rules.minAngle) s -= Math.min(40, (rules.minAngle - ang) * 1.5);
      if (ang > rules.maxAngle) s -= Math.min(40, (ang - rules.maxAngle) * 1.5);
    }
  }

  s -= Math.min(45, errors.length * 15);
  if (color === "red") s -= 10;
  if (conf < 0.7) s -= Math.round((0.7 - conf) * 30); // pénalité confiance
  s -= Math.min(10, asymmetry * 0.15);                 // pénalité asymétrie

  const frameScore = Math.max(0, Math.round(s));
  scoreBuffer.push(frameScore);
  if (scoreBuffer.length > SCORE_WINDOW) scoreBuffer.shift();

  // Moyenne glissante lissée
  return Math.round(scoreBuffer.reduce((a, b) => a + b, 0) / scoreBuffer.length);
}

// ════════════════════════════════════════════════════════════
// 11. LISSAGE D'ANGLE (moyenne mobile pondérée exponentielle)
// ════════════════════════════════════════════════════════════

const SMOOTH_TAU = 0.15; // Constante de temps en secondes
let smoothedAngle = null;
let lastFrameTime = 0;

function smooth(raw, now) {
  if (smoothedAngle === null) {
    smoothedAngle = raw;
    lastFrameTime = now;
    return raw;
  }
  const dt = (now - lastFrameTime) / 1000;
  lastFrameTime = now;
  
  if (dt <= 0 || dt > 1.0) {
    smoothedAngle = raw;
    return raw;
  }
  
  const alpha = 1 - Math.exp(-dt / SMOOTH_TAU);
  smoothedAngle = alpha * raw + (1 - alpha) * smoothedAngle;
  return smoothedAngle;
}

// ════════════════════════════════════════════════════════════
// 12. HUD — mise à jour DOM directe (évite tout re-render)
// ════════════════════════════════════════════════════════════

let _lastErrors   = "";
let _lastExercise = "";

function updateHUD(reps, ang, score, st, errors, conf, vel, exerciseLabel) {
  document.getElementById("h-reps").textContent  = reps;
  
  // Dynamic label for Isometric exercises
  const repsLabel = document.querySelector("#h-reps").nextElementSibling;
  if (repsLabel) {
    repsLabel.textContent = (activeRules && activeRules.isIsometric) ? "Temps" : "Reps";
  }
  
  document.getElementById("h-angle").textContent = ang + "°";
  document.getElementById("h-state").textContent = st;

  // Score avec couleur
  const el = document.getElementById("h-score");
  el.textContent = score;
  el.className   = "hud-val " + (score >= 75 ? "c-green" : score >= 50 ? "c-yellow" : "c-red");

  // Confidence bar
  const cb = document.getElementById("conf-bar");
  cb.style.width      = Math.round(conf * 100) + "%";
  cb.style.background = conf >= 0.7 ? "#34d399" : conf >= 0.4 ? "#fbbf24" : "#f87171";

  // Velocity bar (normalisé max ±180°/s)
  const vPct = Math.min(100, Math.max(0, Math.abs(vel) / 180 * 100));
  document.getElementById("velocity-bar").style.height = vPct + "%";

  // Errors (diff pour éviter les re-render inutiles)
  const errKey = errors.join("|");
  if (errKey !== _lastErrors) {
    _lastErrors = errKey;
    document.getElementById("errors").innerHTML =
      errors.map(e => '<div class="err-pill">' + e + '</div>').join("");
  }

  // Auto-classify label
  if (exerciseLabel && exerciseLabel !== _lastExercise) {
    _lastExercise = exerciseLabel;
    const card = document.getElementById("h-exercise-card");
    card.style.display = "";
    document.getElementById("h-exercise").textContent = exerciseLabel.toUpperCase();
  }
}

// Rep flash visuel
function flashRep() {
  const el = document.getElementById("rep-flash");
  el.style.background = "rgba(52,211,153,.35)";
  setTimeout(() => { el.style.background = "rgba(52,211,153,.0)"; }, 150);
}

// ════════════════════════════════════════════════════════════
// 13. BRIDGE THROTTLE (réduction traffic WebView ↔ RN)
//     Envoie max 10 messages/s au lieu de 30fps
// ════════════════════════════════════════════════════════════

const BRIDGE_INTERVAL_MS = 100; // 10 fps max vers React Native
let lastBridgePost = 0;

function postToRN(data) {
  const now = Date.now();
  if (now - lastBridgePost < BRIDGE_INTERVAL_MS) return;
  lastBridgePost = now;
  const msg = JSON.stringify(data);
  if (window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(msg);
  } else if (window.parent) {
    window.parent.postMessage(msg, "*");
  }
}

// ════════════════════════════════════════════════════════════
// 14. ÉTAT GLOBAL RUNTIME
// ════════════════════════════════════════════════════════════

let activeRules      = INJECTED_RULES;  // null = mode auto-classify
let detectedExercise = null;            // clé auto-classifiée

// ════════════════════════════════════════════════════════════
// ÉTAT DU CALIBRAGE ET DU TIMER
// ════════════════════════════════════════════════════════════
const CALIBRATION_DURATION_MS = 3000;
let calibrationStartTime = 0;
let isCalibrated = false;
const calibrationAngles = [];

let cumulativeTimeMs = 0;
let lastActiveTimestamp = 0;

// ════════════════════════════════════════════════════════════
// RESET STATE & BUFFER CLEANUP
// ════════════════════════════════════════════════════════════
function resetExerciseState() {
  reps = 0;
  state = "UP";
  lastRepTime = 0;
  phaseStart = 0;
  angleHistory.length = 0;
  scoreBuffer.length = 0;
  smoothedAngle = null;
  lastAngle = null;
  _lastErrors = "";
  
  // Reset calibration & timer
  calibrationStartTime = 0;
  isCalibrated = false;
  calibrationAngles.length = 0;
  cumulativeTimeMs = 0;
  lastActiveTimestamp = 0;
  for (let key in landmarkHistory) delete landmarkHistory[key];
  
  // Clean HUD DOM
  const repsEl = document.getElementById("h-reps");
  if (repsEl) repsEl.textContent = "0";
  const angleEl = document.getElementById("h-angle");
  if (angleEl) angleEl.textContent = "—";
  const stateEl = document.getElementById("h-state");
  if (stateEl) stateEl.textContent = "—";
  const scoreEl = document.getElementById("h-score");
  if (scoreEl) {
    scoreEl.textContent = "100";
    scoreEl.className = "hud-val c-green";
  }
  const errorsEl = document.getElementById("errors");
  if (errorsEl) errorsEl.innerHTML = "";
}

// Initialize state
resetExerciseState();

// ════════════════════════════════════════════════════════════
// 15. MEDIAPIPE — onResults
// ════════════════════════════════════════════════════════════

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const pose = new Pose({
  locateFile: (f) => "https://cdn.jsdelivr.net/npm/@mediapipe/pose/" + f,
});

pose.setOptions({
  modelComplexity: 1,
  smoothLandmarks: true,
  enableSegmentation: false,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});

pose.onResults((results) => {
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

  if (!results.poseLandmarks) { ctx.restore(); return; }
  const rawLm  = results.poseLandmarks;
  
  // ── 0. Persistance des landmarks (occlusion) ──────────────
  const lm = processLandmarksWithPersistence(rawLm);
  if (!lm) { ctx.restore(); return; }
  const now = Date.now();

  // ── 1. Draw skeleton ──────────────────────────────────────
  const skelColor = (!isCalibrated) ? "#fbbf24" : "#00FF88";
  drawConnectors(ctx, lm, POSE_CONNECTIONS, { color: skelColor, lineWidth: 3 });
  drawLandmarks(ctx, lm,  { color: "#FFFFFF", lineWidth: 2, radius: 3 });

  // ── 2. Auto-classify si nécessaire ────────────────────────
  if (!INJECTED_RULES) {
    const ea = (lm[11]&&lm[13]&&lm[15]) ? calcAngle(lm[11],lm[13],lm[15]) : 180;
    const ka = (lm[23]&&lm[25]&&lm[27]) ? calcAngle(lm[23],lm[25],lm[27]) : 180;
    const key = autoClassify(lm, ea, ka);
    if (key && key !== detectedExercise) {
      detectedExercise = key;
      activeRules      = ALL_RULES[key] || null;
      resetExerciseState();
    }
  }

  if (!activeRules) { ctx.restore(); return; }

  // ── 3. Body scale (normalisation seuils) ─────────────────
  const scale = bodyScale(lm);
  const exLabel = detectedExercise || activeRules.name || null;

  // ── 4. Angle bilatéral ────────────────────────────────────
  const bp = activeRules.bilateralPoints;
  let biResult = { angle: null, asymmetry: 0, confidence: 0 };

  if (bp) {
    biResult = bilateralAngle(lm, bp.left, bp.right, true /* use3D */, activeRules.aggregation || 'avg');
  } else if (activeRules.points) {
    // Fallback unilatéral (legacy ou exercices sans bilatéral)
    const [ai, bi_, ci] = activeRules.points;
    const A = lm[ai], B = lm[bi_], C = lm[ci];
    if (isVis(A) && isVis(B) && isVis(C)) {
      biResult = {
        angle: calcAngle(A, B, C, true),
        asymmetry: 0,
        confidence: confidence(lm, activeRules.points),
      };
    }
  }

  if (biResult.angle === null) { ctx.restore(); return; }
  if (biResult.confidence < 0.4) { ctx.restore(); return; } // landmarks trop incertains

  // ── 5. Lissage exponentiel adaptatif ──────────────────────
  const sAng = smooth(biResult.angle, now);

  // ── 5.5. CALIBRATION AUTOMATIQUE (3 secondes) ─────────────
  if (calibrationStartTime === 0) {
    calibrationStartTime = now;
  }
  const elapsedCalib = now - calibrationStartTime;
  if (elapsedCalib < CALIBRATION_DURATION_MS) {
    calibrationAngles.push(sAng);
    const secsLeft = Math.ceil((CALIBRATION_DURATION_MS - elapsedCalib) / 1000);
    
    // Dessiner les repères d'articulation cibles en jaune (mode calibrage)
    if (bp) {
      drawConnectors(ctx, lm, [
        [bp.left[0], bp.left[1]], [bp.left[1], bp.left[2]],
        [bp.right[0], bp.right[1]], [bp.right[1], bp.right[2]],
      ], { color: "#fbbf24", lineWidth: 7 });
    } else if (activeRules.points) {
      drawConnectors(ctx, lm, [
        [activeRules.points[0], activeRules.points[1]],
        [activeRules.points[1], activeRules.points[2]],
      ], { color: "#fbbf24", lineWidth: 7 });
    }
    ctx.restore();
    
    updateHUD(
      "CALIB", 
      Math.round(sAng), 
      100, 
      secsLeft + "s", 
      ["Calibrage en cours...", "Tenez la position de départ"], 
      biResult.confidence, 
      0, 
      exLabel
    );
    return;
  } else if (!isCalibrated) {
    isCalibrated = true;
    if (calibrationAngles.length > 0) {
      const avgStart = calibrationAngles.reduce((a, b) => a + b, 0) / calibrationAngles.length;
      const defaultUp = activeRules.upAngle;
      const defaultDown = activeRules.downAngle;
      if (defaultUp && defaultDown) {
        if (defaultUp > defaultDown) {
          // Exercices standard : point de départ en extension (ex: squat, curl...)
          activeRules.upAngle = Math.min(defaultUp, avgStart - 5);
          const rom = defaultUp - defaultDown;
          activeRules.downAngle = activeRules.upAngle - rom;
        } else {
          // Exercices inversés : point de départ fermé (ex: jumping jack)
          activeRules.downAngle = Math.max(defaultDown, avgStart + 10);
          const rom = defaultDown - defaultUp;
          activeRules.upAngle = activeRules.downAngle - rom;
        }
      }
    }
  }

  // ── 6. Analyse temporelle ─────────────────────────────────
  const { velocity, acceleration } = temporalAnalysis(sAng, now);

  // ── 7. Couleur indicateur angle ───────────────────────────
  let color = "green";
  if (activeRules.minAngle && activeRules.maxAngle) {
    if (sAng < activeRules.minAngle || sAng > activeRules.maxAngle) color = "red";
  } else if (activeRules.downAngle && activeRules.upAngle) {
    if (activeRules.upAngle > activeRules.downAngle) {
      // Standard
      if (sAng > activeRules.downAngle && sAng < activeRules.upAngle) color = "red";
    } else {
      // Inversé (Jumping Jack)
      if (sAng < activeRules.downAngle || sAng > activeRules.upAngle) color = "red";
    }
  }

  // ── 9. Erreurs avancées ───────────────────────────────────
  const exKey = detectedExercise || activeRules.exerciseKey || null;
  const errors = detectErrors(lm, exKey, scale);

  // ── 8. Compteur de reps / Timer isométrique ──────────────
  let r = 0;
  let st = "—";
  
  if (activeRules.isIsometric) {
    const isGoodPosture = (sAng >= activeRules.minAngle && sAng <= activeRules.maxAngle && errors.length === 0);
    if (isGoodPosture) {
      if (lastActiveTimestamp === 0) {
        lastActiveTimestamp = now;
      } else {
        cumulativeTimeMs += (now - lastActiveTimestamp);
        lastActiveTimestamp = now;
      }
      st = "GAINAGE";
    } else {
      lastActiveTimestamp = 0;
      st = "POSTURE REPRISE";
    }
    
    // Formater le temps écoulé MM:SS
    const totalSecs = Math.floor(cumulativeTimeMs / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    r = (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
  } else {
    const { reps: repsCount, state: stateName, repCompleted } = updateRepCounter(sAng, activeRules, now);
    r = repsCount;
    st = stateName;
    if (repCompleted) flashRep();
  }

  // ── 10. Asymétrie ─────────────────────────────────────────
  const asymmetry = computeAsymmetry(lm);
  // Avertissement asymétrie significative (>25)
  if (asymmetry > 25 && !errors.find(e => e.includes("asymétrie"))) {
    if (biResult.asymmetry !== undefined && biResult.asymmetry > 15) {
      errors.push("⚠️ Asymétrie gauche/droite : " + Math.round(biResult.asymmetry) + "°");
    }
  }

  // ── 11. Score ─────────────────────────────────────────────
  const score = computeScore(sAng, activeRules, errors, color, biResult.confidence, biResult.asymmetry || 0);

  // ── 12. Surbrillance articulations cibles ─────────────────
  if (bp) {
    drawConnectors(ctx, lm, [
      [bp.left[0], bp.left[1]], [bp.left[1], bp.left[2]],
      [bp.right[0], bp.right[1]], [bp.right[1], bp.right[2]],
    ], { color, lineWidth: 7 });
  } else if (activeRules.points) {
    drawConnectors(ctx, lm, [
      [activeRules.points[0], activeRules.points[1]],
      [activeRules.points[1], activeRules.points[2]],
    ], { color, lineWidth: 7 });
  }

  ctx.restore();

  // ── 13. HUD (mise à jour DOM directe, 30fps) ──────────────
  updateHUD(r, Math.round(sAng), score, st, errors, biResult.confidence, velocity, exLabel);

  // ── 14. Bridge React Native (throttlé à 10fps) ────────────
  postToRN({
    event:      "frame",
    reps:       r,
    angle:      Math.round(sAng),
    color,
    state:      st,
    score,
    errors,
    confidence: Math.round(biResult.confidence * 100),
    velocity:   Math.round(velocity),
    acceleration: Math.round(acceleration),
    asymmetry,
    exercise:   exLabel,
  });
});

// ════════════════════════════════════════════════════════════
// 16. CAMÉRA
// ════════════════════════════════════════════════════════════

const video  = document.getElementById("video");
const camera = new Camera(video, {
  onFrame: async () => await pose.send({ image: video }),
  width: 640,
  height: 480,
});
camera.start();
</script>
</body>
</html>
`;

  // Memoize WebView source to prevent reload loop
  const webViewSource = useMemo(() => {
    if (exerciseId && !rules) return null;
    return { 
      html: buildHtml(rules),
      baseUrl: "https://localhost"
    };
  }, [rules, exerciseId]);

  // ─────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────

  if (loading) return (
    <View style={styles.center}>
      <Text style={{ color: Colors.dark.text }}>Chargement de la caméra...</Text>
    </View>
  );

  if (exerciseId && !exercise) return (
    <View style={styles.center}>
      <Text style={{ color: Colors.dark.text }}>Exercice introuvable.</Text>
    </View>
  );

  if (exerciseId && exercise && !rules) return (
    <View style={styles.center}>
      <MaterialCommunityIcons
        name="alert-circle-outline" size={60}
        color={Colors.dark.primary} style={{ marginBottom: 20 }}
      />
      <Text style={styles.errorTitle}>Analyse non disponible</Text>
      <Text style={styles.errorText}>
        L'IA ne supporte pas encore l'analyse pour "{exercise.name}".
      </Text>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backButtonText}>Retour</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {Platform.OS === "web" ? (
        <iframe
          srcDoc={webViewSource?.html}
          style={{ width: "100%", height: "100%", border: "none" }}
          allow="camera; autoplay; playsinline"
        />
      ) : (
        <WebView
          ref={webviewRef}
          source={webViewSource}
          originWhitelist={['*']}
          javaScriptEnabled
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          mediaCapturePermissionGrantType="grant"
          style={styles.webview}
          onMessage={(event) => {
            try {
              const now = Date.now();
              if (now - lastUpdateRef.current < 80) return;
              lastUpdateRef.current = now;
              const data = JSON.parse(event.nativeEvent.data);
              setLiveData(data);
            } catch (_) {}
          }}
        />
      )}

      {/* Score overlay React Native (optionnel — le HUD WebView est déjà présent) */}
      {liveData.confidence !== undefined && (
        <View style={styles.rnOverlay} pointerEvents="none">
          <Text style={[
            styles.rnScore,
            { color: (liveData.score ?? 100) >= 75 ? "#34d399"
                   : (liveData.score ?? 100) >= 50 ? "#fbbf24" : "#f87171" }
          ]}>
            {liveData.score ?? "—"}/100
          </Text>
          {liveData.confidence !== undefined && (
            <Text style={styles.rnConf}>
              Conf. {liveData.confidence}%
            </Text>
          )}
        </View>
      )}

      {/* Bouton retour */}
      <TouchableOpacity onPress={() => router.back()} style={styles.exitButton}>
        <MaterialCommunityIcons name="close" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  webview:   { flex: 1, backgroundColor: "transparent" },
  center: {
    flex: 1, justifyContent: "center", alignItems: "center",
    backgroundColor: Colors.dark.background, padding: 20,
  },
  errorTitle: {
    fontSize: 22, fontWeight: "bold",
    color: Colors.dark.text, marginBottom: 10, textAlign: "center",
  },
  errorText: {
    fontSize: 16, color: Colors.dark.textSecondary,
    textAlign: "center", marginBottom: 30,
  },
  backButton: {
    backgroundColor: Colors.dark.glassBg,
    paddingVertical: 12, paddingHorizontal: 24,
    borderRadius: 12, borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  backButtonText: { color: Colors.dark.primary, fontSize: 16, fontWeight: "bold" },
  exitButton: {
    position: "absolute", top: 50, right: 20,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center", alignItems: "center", zIndex: 100,
  },
  // Score overlay React Native
  rnOverlay: {
    position: "absolute", bottom: 40, left: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 14, paddingVertical: 8, paddingHorizontal: 16,
  },
  rnScore: { fontSize: 22, fontWeight: "800" },
  rnConf:  { fontSize: 11, color: "rgba(255,255,255,.5)", marginTop: 2 },
});
