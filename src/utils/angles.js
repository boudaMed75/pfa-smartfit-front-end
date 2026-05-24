/**
 * angles.js — Moteur biomécanique production-ready
 *
 * Responsabilités :
 *  ✓ Géométrie 2D/3D (utilise z MediaPipe)
 *  ✓ Visibilité checks avec seuil configurable
 *  ✓ Analyse bilatérale (gauche+droite → moyenne ou fallback)
 *  ✓ Thresholds adaptatifs normalisés sur bodyScale (avec fallbacks)
 *  ✓ Score de confiance landmark
 *  ✓ Trunk angle (robuste aux occlusions partielles), asymmetry score
 *  ✓ Détection d'erreurs avancées multi-exercices (indépendantes du miroir)
 *  ✓ Lissage d'angle temporel exporté
 */

// ─────────────────────────────────────────────────────────────
// INDICES LANDMARKS MEDIAPIPE POSE (33 points)
// ─────────────────────────────────────────────────────────────
export const LM = {
  NOSE: 0,
  LEFT_SHOULDER: 11,  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,     RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,     RIGHT_WRIST: 16,
  LEFT_HIP: 23,       RIGHT_HIP: 24,
  LEFT_KNEE: 25,      RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,     RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,      RIGHT_HEEL: 30,
  LEFT_FOOT: 31,      RIGHT_FOOT: 32,
};

/** Seuil de visibilité minimal pour un landmark fiable */
export const VISIBILITY_THRESHOLD = 0.65;

// ─────────────────────────────────────────────────────────────
// GÉOMÉTRIE
// ─────────────────────────────────────────────────────────────

/**
 * Angle en degrés entre trois points A-B-C, B = sommet.
 * Supporte 2D et 3D (z MediaPipe inclus si use3D=true).
 * Clampe [-1,1] sur l'entrée de acos et gère les valeurs nulles pour éviter les NaNs.
 */
export function angle(A, B, C, use3D = false) {
  if (!A || !B || !C) return 0;
  
  const az = use3D ? (A.z || 0) : 0;
  const bz = use3D ? (B.z || 0) : 0;
  const cz = use3D ? (C.z || 0) : 0;

  const ab = { x: (A.x || 0) - (B.x || 0), y: (A.y || 0) - (B.y || 0), z: az - bz };
  const cb = { x: (C.x || 0) - (B.x || 0), y: (C.y || 0) - (B.y || 0), z: cz - bz };

  const dot  = ab.x * cb.x + ab.y * cb.y + ab.z * cb.z;
  const mag1 = Math.hypot(ab.x, ab.y, ab.z);
  const mag2 = Math.hypot(cb.x, cb.y, cb.z);

  if (isNaN(dot) || isNaN(mag1) || isNaN(mag2) || mag1 === 0 || mag2 === 0) return 0;
  const cosTheta = dot / (mag1 * mag2);
  if (isNaN(cosTheta)) return 0;
  return Math.acos(Math.max(-1, Math.min(1, cosTheta))) * 180 / Math.PI;
}

/** Distance 2D entre deux landmarks normalisés */
export function dist2D(A, B) {
  if (!A || !B) return 0;
  return Math.hypot((A.x || 0) - (B.x || 0), (A.y || 0) - (B.y || 0));
}

// ─────────────────────────────────────────────────────────────
// VISIBILITÉ & CONFIANCE
// ─────────────────────────────────────────────────────────────

/** Retourne true si le landmark existe et a une visibilité suffisante */
export function isVisible(pt, threshold = VISIBILITY_THRESHOLD) {
  return !!pt && (pt.visibility === undefined || pt.visibility >= threshold);
}

/**
 * Score de confiance [0,1] sur un ensemble d'indices de landmarks.
 */
export function landmarkConfidence(lm, indices) {
  if (!lm || !indices || !indices.length) return 0;
  let sum = 0;
  let validCount = 0;
  for (const i of indices) {
    if (lm[i]) {
      sum += (lm[i].visibility ?? 0);
      validCount++;
    }
  }
  return validCount > 0 ? sum / validCount : 0;
}

// ─────────────────────────────────────────────────────────────
// NORMALISATION / BODY SCALE
// ─────────────────────────────────────────────────────────────

/**
 * Calcule la hauteur du corps normalisée (épaule → cheville) dans l'espace image.
 * Intègre des fallbacks robustes (torse, largeur d'épaules) pour les situations
 * d'occlusion partielle (très courant en gainage et pushup).
 */
export function getBodyScale(lm) {
  if (!lm) return 1.0;
  const ls = lm[LM.LEFT_SHOULDER],  la = lm[LM.LEFT_ANKLE];
  const rs = lm[LM.RIGHT_SHOULDER], ra = lm[LM.RIGHT_ANKLE];

  const leftOk  = isVisible(ls) && isVisible(la);
  const rightOk = isVisible(rs) && isVisible(ra);

  if (leftOk && rightOk) return (dist2D(ls, la) + dist2D(rs, ra)) / 2;
  if (leftOk)  return dist2D(ls, la);
  if (rightOk) return dist2D(rs, ra);

  // Fallback 1 : Épaules -> Hanches (torse) * 2.2
  const lh = lm[LM.LEFT_HIP], rh = lm[LM.RIGHT_HIP];
  const leftTorsoOk = isVisible(ls) && isVisible(lh);
  const rightTorsoOk = isVisible(rs) && isVisible(rh);
  if (leftTorsoOk && rightTorsoOk) return ((dist2D(ls, lh) + dist2D(rs, rh)) / 2) * 2.2;
  if (leftTorsoOk) return dist2D(ls, lh) * 2.2;
  if (rightTorsoOk) return dist2D(rs, rh) * 2.2;

  // Fallback 2 : Largeur d'épaules (Shoulder width) * 2.5
  if (isVisible(ls) && isVisible(rs)) return dist2D(ls, rs) * 2.5;

  return 1.0; // Fallback ultime neutre
}

// ─────────────────────────────────────────────────────────────
// ANALYSE BILATÉRALE
// ─────────────────────────────────────────────────────────────

/**
 * Calcule l'angle bilatéral (moyenne gauche/droite ou min/max) avec fallback unilatéral.
 */
export function bilateralAngle(lm, leftPts, rightPts, use3D = false, aggregation = 'avg') {
  if (!lm) return { angle: null, leftAngle: null, rightAngle: null, asymmetry: 0, side: null, confidence: 0 };
  
  const [la, lb, lc] = leftPts.map(i => lm[i]);
  const [ra, rb, rc] = rightPts.map(i => lm[i]);

  const leftOk  = [la, lb, lc].every(p => isVisible(p));
  const rightOk = [ra, rb, rc].every(p => isVisible(p));

  if (leftOk && rightOk) {
    const la_ = angle(la, lb, lc, use3D);
    const ra_ = angle(ra, rb, rc, use3D);
    let finalAngle;
    if (aggregation === 'min') {
      finalAngle = Math.min(la_, ra_);
    } else if (aggregation === 'max') {
      finalAngle = Math.max(la_, ra_);
    } else {
      finalAngle = (la_ + ra_) / 2;
    }
    return {
      angle: finalAngle,
      leftAngle: la_,
      rightAngle: ra_,
      asymmetry: Math.abs(la_ - ra_),
      side: 'bilateral',
      confidence: (landmarkConfidence(lm, leftPts) + landmarkConfidence(lm, rightPts)) / 2,
    };
  }
  if (leftOk) {
    const la_ = angle(la, lb, lc, use3D);
    return {
      angle: la_,
      leftAngle: la_,
      rightAngle: null,
      asymmetry: 0,
      side: 'left',
      confidence: landmarkConfidence(lm, leftPts),
    };
  }
  if (rightOk) {
    const ra_ = angle(ra, rb, rc, use3D);
    return {
      angle: ra_,
      leftAngle: null,
      rightAngle: ra_,
      asymmetry: 0,
      side: 'right',
      confidence: landmarkConfidence(lm, rightPts),
    };
  }
  return { angle: null, leftAngle: null, rightAngle: null, asymmetry: 0, side: null, confidence: 0 };
}

// ─────────────────────────────────────────────────────────────
// BIOMÉCANIQUES AVANCÉES
// ─────────────────────────────────────────────────────────────

/**
 * Angle du tronc par rapport à la verticale [0°=droit, 90°=horizontal].
 * Supporte la détection croisée si certains landmarks latéraux sont occlus.
 */
export function trunkAngle(lm) {
  if (!lm) return null;
  const ls = lm[LM.LEFT_SHOULDER],  rs = lm[LM.RIGHT_SHOULDER];
  const lh = lm[LM.LEFT_HIP],       rh = lm[LM.RIGHT_HIP];

  let dx = 0, dy = 0, count = 0;
  
  // 1. Alignement ipsilatéral (même côté)
  if (isVisible(ls) && isVisible(lh)) { dx += ls.x - lh.x; dy += ls.y - lh.y; count++; }
  if (isVisible(rs) && isVisible(rh)) { dx += rs.x - rh.x; dy += rs.y - rh.y; count++; }
  
  // 2. Fallback croisé si un côté est occlus
  if (count === 0) {
    if (isVisible(ls) && isVisible(rh)) { dx += ls.x - rh.x; dy += ls.y - rh.y; count++; }
    if (isVisible(rs) && isVisible(lh)) { dx += rs.x - lh.x; dy += rs.y - lh.y; count++; }
  }
  
  if (count === 0) return null;

  dx /= count; dy /= count;
  return Math.atan2(Math.abs(dx), Math.abs(dy)) * 180 / Math.PI;
}

/**
 * Score d'asymétrie corporelle [0, 100].
 */
export function asymmetryScore(lm) {
  if (!lm) return { score: 0, hipDiff: 0, shoulderDiff: 0, kneeDiff: 0 };
  const lh = lm[LM.LEFT_HIP],      rh = lm[LM.RIGHT_HIP];
  const ls = lm[LM.LEFT_SHOULDER], rs = lm[LM.RIGHT_SHOULDER];
  const lk = lm[LM.LEFT_KNEE],     rk = lm[LM.RIGHT_KNEE];

  const hipDiff      = (isVisible(lh) && isVisible(rh)) ? Math.abs(lh.y - rh.y) : 0;
  const shoulderDiff = (isVisible(ls) && isVisible(rs)) ? Math.abs(ls.y - rs.y) : 0;
  const kneeDiff     = (isVisible(lk) && isVisible(rk)) ? Math.abs(lk.y - rk.y) : 0;

  const scale = getBodyScale(lm);
  const normDiff = (scale && scale > 0.05) ? (hipDiff + shoulderDiff + kneeDiff) / (3 * scale) : 0;

  return {
    score: Math.min(100, Math.round(normDiff * 500)),
    hipDiff, shoulderDiff, kneeDiff,
  };
}

// ─────────────────────────────────────────────────────────────
// DÉTECTION D'ERREURS AVANCÉES
// ─────────────────────────────────────────────────────────────

/**
 * Détecte les erreurs de forme avancées de manière géométriquement robuste.
 */
export function detectAdvancedErrors(lm, exerciseKey, bodyScale = 1) {
  const errors = [];
  if (!lm || lm.length < 33 || !exerciseKey) return errors;

  const K = bodyScale > 0 ? bodyScale : 1;

  const lS = lm[LM.LEFT_SHOULDER],  rS = lm[LM.RIGHT_SHOULDER];
  const lE = lm[LM.LEFT_ELBOW],     rE = lm[LM.RIGHT_ELBOW];
  const lH = lm[LM.LEFT_HIP],       rH = lm[LM.RIGHT_HIP];
  const lK = lm[LM.LEFT_KNEE],      rK = lm[LM.RIGHT_KNEE];
  const lA = lm[LM.LEFT_ANKLE],     rA = lm[LM.RIGHT_ANKLE];

  // ── SQUAT ────────────────────────────────────────────────────
  if (exerciseKey === 'squat') {
    // Knee valgus (indépendant du miroir grâce aux ratios de distances)
    if (isVisible(lK) && isVisible(rK) && isVisible(lA) && isVisible(rA) && isVisible(lH) && isVisible(rH)) {
      const hipDist = dist2D(lH, rH);
      const kneeDist = dist2D(lK, rK);
      const ankleDist = dist2D(lA, rA);
      if (kneeDist < 0.75 * hipDist && kneeDist < 0.85 * ankleDist) {
        errors.push("⚠️ Genoux vers l'intérieur (knee valgus)");
      }
    }

    // Trunk angle (dos penché)
    const trunk = trunkAngle(lm);
    if (trunk !== null && trunk > 45) errors.push("⚠️ Dos trop penché en avant");

    // Hanches désalignées
    if (isVisible(lH) && isVisible(rH) && Math.abs(lH.y - rH.y) > 0.06 * K) {
      errors.push("⚠️ Hanches désalignées");
    }

    // Knee over toe (indépendant de la direction grâce au produit vectoriel de direction)
    if (isVisible(lK) && isVisible(lA) && isVisible(lH)) {
      const kneeAnkleDiff = lK.x - lA.x;
      const hipAnkleDiff = lH.x - lA.x;
      if (Math.abs(kneeAnkleDiff) > 0.07 * K && (kneeAnkleDiff * hipAnkleDiff) < 0) {
        errors.push("⚠️ Genou trop en avant du pied");
      }
    }
  }

  // ── PUSH-UP ─────────────────────────────────────────────────
  if (exerciseKey === 'pushup') {
    if (isVisible(lS) && isVisible(lH) && isVisible(lA)) {
      const midY = (lS.y + lA.y) / 2;
      if (lH.y > midY + 0.07 * K) errors.push("⚠️ Hanches affaissées — gainage");
      if (lH.y < midY - 0.07 * K) errors.push("⚠️ Hanches trop hautes");
    }
    if (isVisible(lS) && isVisible(rS) && Math.abs(lS.y - rS.y) > 0.05 * K) {
      errors.push("⚠️ Épaules désalignées");
    }
  }

  // ── LUNGES ──────────────────────────────────────────────────
  if (exerciseKey === 'lunges') {
    if (isVisible(lK) && isVisible(lA) && isVisible(lH)) {
      const kneeAnkleDiff = lK.x - lA.x;
      const hipAnkleDiff = lH.x - lA.x;
      if (Math.abs(kneeAnkleDiff) > 0.07 * K && (kneeAnkleDiff * hipAnkleDiff) < 0) {
        errors.push("⚠️ Genou trop en avant du pied");
      }
    }
    if (isVisible(lH) && isVisible(rH) && Math.abs(lH.y - rH.y) > 0.07 * K) {
      errors.push("⚠️ Hanches désalignées");
    }
  }

  // ── DEADLIFT ────────────────────────────────────────────────
  if (exerciseKey === 'deadlift') {
    const trunk = trunkAngle(lm);
    if (trunk !== null && trunk > 65) {
      errors.push("⚠️ Dos trop horizontal");
    }
  }

  // ── PLANK ───────────────────────────────────────────────────
  if (exerciseKey === 'plank') {
    if (isVisible(lS) && isVisible(lH) && isVisible(lA)) {
      const midY = (lS.y + lA.y) / 2;
      if (lH.y > midY + 0.06 * K) errors.push("⚠️ Hanches affaissées");
      if (lH.y < midY - 0.06 * K) errors.push("⚠️ Hanches trop hautes");
    }
  }

  // ── BICEP CURL ──────────────────────────────────────────────
  if (exerciseKey === 'bicepCurl') {
    if (isVisible(lS) && isVisible(lE) && isVisible(lH)) {
      const elbDrift = angle(lS, lE, lH);
      if (elbDrift > 35) errors.push("⚠️ Gardez le coude fixe au corps");
    }
  }

  // ── SHOULDER PRESS ──────────────────────────────────────────
  if (exerciseKey === 'shoulderPress') {
    const t = trunkAngle(lm);
    if (t !== null && t > 25) errors.push("⚠️ Ne cambrez pas trop le dos");
  }

  // ── HIP THRUST ──────────────────────────────────────────────
  if (exerciseKey === 'hipThrust') {
    if (isVisible(lS) && isVisible(lH) && isVisible(lK)) {
      const hipAng = angle(lS, lH, lK);
      if (hipAng < 155) errors.push("⚠️ Poussez les hanches plus haut");
    }
  }

  // ── JUMPING JACK ────────────────────────────────────────────
  if (exerciseKey === 'jumpingJack') {
    if (isVisible(lS) && isVisible(lE) && isVisible(rS) && isVisible(rE)) {
      if (lE.y > lS.y || rE.y > rS.y) {
        errors.push("⚠️ Levez les bras plus haut");
      }
    }
  }

  return errors;
}

// ─────────────────────────────────────────────────────────────
// UTILS DE LISSAGE
// ─────────────────────────────────────────────────────────────

/**
 * Lissage exponentiel d'un angle en fonction du delta de temps (dt).
 */
export function smoothAngle(rawAngle, prevSmoothed, dt, tau = 0.15) {
  if (prevSmoothed === null || prevSmoothed === undefined) return rawAngle;
  if (dt <= 0 || dt > 1.0) return rawAngle;
  const alpha = 1 - Math.exp(-dt / tau);
  return alpha * rawAngle + (1 - alpha) * prevSmoothed;
}