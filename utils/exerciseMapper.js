/**
 * exerciseMapper.js — Registre des exercices et auto-classification
 *
 * Responsabilités :
 *  ✓ Registre complet des règles par exercice
 *  ✓ Mapping nom → règles (getRules)
 *  ✓ Auto-classification JS injectable dans la WebView (autoClassifyJS)
 */

// ─────────────────────────────────────────────────────────────
// REGISTRE DES EXERCICES
// ─────────────────────────────────────────────────────────────

/**
 * Structure d'une règle d'exercice :
 *
 * points     {number[3]}  indices MediaPipe [A, B, C] pour le calcul d'angle
 *                         Préférer le côté gauche ici ; l'analyse bilatérale
 *                         est gérée dans bilateralPoints.
 *
 * bilateralPoints {{left, right}} indices gauche/droite pour analyse bilatérale.
 *
 * downAngle  {number}     angle (°) en phase basse  → rep comptée si on descend sous ce seuil
 * upAngle    {number}     angle (°) en phase haute   → rep complétée si on remonte au-dessus
 * minAngle   {number}     (exercices isométriques) limite basse acceptable
 * maxAngle   {number}     (exercices isométriques) limite haute acceptable
 *
 * exerciseKey {string}    clé courte utilisée par detectAdvancedErrors
 * errors      {Object}    messages d'erreur localisés (référence, non utilisés en runtime)
 */
export const rules = {
  squat: {
    name: "Squat",
    exerciseKey: "squat",
    points: [23, 25, 27],
    bilateralPoints: {
      left:  [23, 25, 27],
      right: [24, 26, 28],
    },
    downAngle: 85,
    upAngle: 160,
    errors: {
      tooHigh: "Descends plus bas",
      kneeOverToe: "Genoux trop en avant",
      backBent: "Dos penché",
    },
  },

  pushup: {
    name: "Push-up",
    exerciseKey: "pushup",
    points: [11, 13, 15],
    bilateralPoints: {
      left:  [11, 13, 15],
      right: [12, 14, 16],
    },
    downAngle: 80,
    upAngle: 160,
    errors: {
      notLowEnough: "Descends plus",
      elbowsOut: "Rentre les coudes",
      hipsSagging: "Garde le corps droit",
    },
  },

  bicepCurl: {
    name: "Bicep Curl",
    exerciseKey: "bicepCurl",
    points: [11, 13, 15],
    bilateralPoints: {
      left:  [11, 13, 15],
      right: [12, 14, 16],
    },
    downAngle: 50,
    upAngle: 155,
    errors: {
      swinging: "Ne balance pas le bras",
      elbowMoving: "Garde le coude fixe",
    },
  },

  lunges: {
    name: "Lunges",
    exerciseKey: "lunges",
    points: [23, 25, 27],
    bilateralPoints: {
      left:  [23, 25, 27],
      right: [24, 26, 28],
    },
    aggregation: "min", // Prend le genou le plus fléchi (actif)
    downAngle: 90,
    upAngle: 160,
    errors: {
      kneeForward: "Genou trop avancé",
      imbalance: "Garde l'équilibre",
    },
  },

  plank: {
    name: "Plank",
    exerciseKey: "plank",
    isIsometric: true, // Exercice isométrique
    points: [11, 23, 27],
    bilateralPoints: {
      left:  [11, 23, 27],
      right: [12, 24, 28],
    },
    minAngle: 160,
    maxAngle: 180,
    errors: {
      hipsLow: "Remonte les hanches",
      hipsHigh: "Descends les hanches",
    },
  },

  legRaise: {
    name: "Leg Raise",
    exerciseKey: "legRaise",
    points: [11, 23, 25], // Flexion de hanche stable (Épaule-Hanche-Genou)
    bilateralPoints: {
      left:  [11, 23, 25],
      right: [12, 24, 26],
    },
    downAngle: 95, // Jambes levées (angle de hanche fermé)
    upAngle: 165,   // Jambes posées (corps aligné)
    errors: {
      notHighEnough: "Monte plus la jambe",
      backArch: "Garde le dos au sol",
    },
  },

  jumpingJack: {
    name: "Jumping Jack",
    exerciseKey: "jumpingJack",
    points: [23, 11, 13], // Abduction d'épaule stable (Hanche-Épaule-Coude)
    bilateralPoints: {
      left:  [23, 11, 13],
      right: [24, 12, 14],
    },
    downAngle: 45,  // Bras le long du corps (angle fermé)
    upAngle: 140,   // Bras levés au-dessus de la tête (angle ouvert)
    errors: {
      armsLow: "Lève les bras",
      legsNarrow: "Écarte les jambes",
    },
  },

  deadlift: {
    name: "Deadlift",
    exerciseKey: "deadlift",
    points: [11, 23, 25],
    bilateralPoints: {
      left:  [11, 23, 25],
      right: [12, 24, 26],
    },
    downAngle: 70, // Plus accessible que 60
    upAngle: 165,  // Plus accessible que 170
    errors: {
      backRounded: "Garde le dos droit",
      kneesTooBent: "Plie moins les genoux",
    },
  },

  hipThrust: {
    name: "Hip Thrust",
    exerciseKey: "hipThrust",
    points: [11, 23, 25],
    bilateralPoints: {
      left:  [11, 23, 25],
      right: [12, 24, 26],
    },
    downAngle: 80, // Plus accessible que 70
    upAngle: 160,  // Plus accessible que 170
    errors: {
      notHighEnough: "Monte plus les hanches",
      neckStrain: "Garde la tête neutre",
    },
  },

  shoulderPress: {
    name: "Shoulder Press",
    exerciseKey: "shoulderPress",
    points: [11, 13, 15],
    bilateralPoints: {
      left:  [11, 13, 15],
      right: [12, 14, 16],
    },
    downAngle: 85,
    upAngle: 160,
    errors: {
      notFullExtension: "Tends complètement les bras",
      elbowsWide: "Rentre les coudes",
    },
  },

  pullup: {
    name: "Pull-up",
    exerciseKey: "pullup",
    points: [11, 13, 15],
    bilateralPoints: {
      left:  [11, 13, 15],
      right: [12, 14, 16],
    },
    downAngle: 65, // Plus réaliste que 50
    upAngle: 155,  // Plus réaliste que 150
    errors: {
      notHighEnough: "Tire plus haut",
      armsNotStraight: "Tends les bras en bas",
    },
  },

  pullover: {
    name: "Pullover",
    exerciseKey: "pullover",
    points: [23, 11, 13],
    bilateralPoints: {
      left:  [23, 11, 13],
      right: [24, 12, 14],
    },
    downAngle: 95,
    upAngle: 155,
    errors: {
      bendElbows: "Garde les bras tendus",
    },
  },
};

// ─────────────────────────────────────────────────────────────
// MAPPING NOM → RÈGLES
// ─────────────────────────────────────────────────────────────

/**
 * Retourne les règles de l'exercice correspondant au nom fourni.
 * Comparaison insensible à la casse et aux diacritiques.
 *
 * @param {string} name - nom de l'exercice (depuis l'API ou l'utilisateur)
 * @returns {Object|null} règles ou null si non supporté
 */
export function getRules(name) {
  if (!name) return null;
  const n = name.toLowerCase();

  if (n.includes("squat"))                          return rules.squat;
  if (n.includes("push"))                           return rules.pushup;
  if (n.includes("curl"))                           return rules.bicepCurl;
  if (n.includes("lunge"))                          return rules.lunges;
  if (n.includes("plank"))                          return rules.plank;
  if (n.includes("deadlift"))                       return rules.deadlift;
  if (n.includes("leg raise"))                      return rules.legRaise;
  if (n.includes("jack"))                           return rules.jumpingJack;
  if (n.includes("hip thrust") || n.includes("hip thrust")) return rules.hipThrust;
  if (n.includes("press"))                          return rules.shoulderPress;
  if (n.includes("pull-up") || n.includes("pull up")) return rules.pullup;
  if (n.includes("pullover"))                       return rules.pullover;

  return null;
}

// ─────────────────────────────────────────────────────────────
// AUTO-CLASSIFICATION — CODE JS INJECTABLE DANS LA WEBVIEW
// ─────────────────────────────────────────────────────────────

/**
 * autoClassifyJS
 *
 * Ce string contient la fonction JS `autoClassify(lm, elbowAngle, kneeAngle)`
 * et `AUTO_RULES` — ils sont injectés directement dans le <script> de la WebView
 * via string template (${autoClassifyJS}).
 *
 * Détection :
 *  - push-up   : corps horizontal (torsoHeight < 0.15) + coudes fléchis
 *  - squat     : hanches basses (hipHeight < 0.35)     + genoux fléchis
 *  - bicepCurl : corps vertical + coude très fléchi    + épaule haute
 *
 * Stabilisation : la classification n'est acceptée qu'après 8 frames consécutives
 * sur le même exercice (évite les faux positifs en transition).
 */
export const autoClassifyJS = `
// Stabilisation : N frames consécutives avec système de vote majoritaire
let _classifyBuffer = [];
const CLASSIFY_STABLE_FRAMES = 8;

function autoClassify(lm, elbowAngle, kneeAngle) {
  const ls = lm[11], lh = lm[23], lk = lm[25], la = lm[27], lw = lm[15];
  if (!ls || !lh || !lk || !la || !lw) return null;

  // Calcul de l'inclinaison du tronc par rapport à la verticale (indépendant de la taille)
  const dx = ls.x - lh.x;
  const dy = ls.y - lh.y;
  const trunkAngle = Math.atan2(Math.abs(dx), Math.abs(dy)) * 180 / Math.PI;

  // Si le tronc est incliné à plus de 55° par rapport à la verticale, on considère que le corps est horizontal (couché)
  const isHoriz  = trunkAngle > 55;

  let candidate = null;
  if (isHoriz && elbowAngle < 140) {
    candidate = 'pushup';
  } else if (!isHoriz && kneeAngle < 120) {
    candidate = 'squat';
  } else if (!isHoriz && elbowAngle < 100) {
    candidate = 'bicepCurl';
  }

  // Stabilisation temporelle par vote majoritaire
  _classifyBuffer.push(candidate);
  if (_classifyBuffer.length > CLASSIFY_STABLE_FRAMES) _classifyBuffer.shift();

  // Compter les occurrences de chaque candidat dans le buffer
  const counts = {};
  for (let i = 0; i < _classifyBuffer.length; i++) {
    const val = _classifyBuffer[i];
    if (val) {
      counts[val] = (counts[val] || 0) + 1;
    }
  }

  // Trouver le gagnant majoritaire
  let winner = null;
  let maxCount = 0;
  for (const val in counts) {
    if (counts[val] > maxCount) {
      maxCount = counts[val];
      winner = val;
    }
  }

  // On valide uniquement si le gagnant représente au moins 6/8 frames
  const isStable = winner !== null && maxCount >= 6;
  return isStable ? winner : null;
}
`;
