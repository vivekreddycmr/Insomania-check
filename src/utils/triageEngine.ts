import type {
  FactorImpact,
  ParsedScreeningInputs,
  RiskTier,
  ScreeningFormState,
  ScreeningResult,
  ValidationErrors,
} from '../types/screening';

// Exact 80% training-split StandardScaler values (Sleep Health & Lifestyle dataset)
export const DATASET_MEANS = {
  age: 42.291,
  sleepDuration: 7.1331,
  qualityOfSleep: 7.3144,
  physicalActivityLevel: 58.806,
  stressLevel: 5.3512,
  bmiScore: 0.4649,
  systolicBP: 128.4883,
  diastolicBP: 84.6388,
  restingHeartRate: 70.1137,
  dailySteps: 6775.5853,
} as const;

export const DATASET_SDS = {
  age: 8.7127,
  sleepDuration: 0.7959,
  qualityOfSleep: 1.1998,
  physicalActivityLevel: 20.6447,
  stressLevel: 1.7864,
  bmiScore: 0.5498,
  systolicBP: 7.8873,
  diastolicBP: 6.2632,
  restingHeartRate: 4.1895,
  dailySteps: 1608.8507,
} as const;

const MODEL_INTERCEPT = -3.0934;

const MODEL_COEFS = {
  age: 1.181,
  sleepDuration: -1.2953,
  qualityOfSleep: -0.7774,
  physicalActivityLevel: -0.1133,
  stressLevel: 0.2732,
  bmiScore: 1.7424,
  systolicBP: -0.0046,
  diastolicBP: -0.4539,
  restingHeartRate: -1.3189,
  dailySteps: -1.2295,
} as const;

export const MODEL_METADATA = {
  algorithm: 'Standardized Logistic Regression',
  dataset: 'Sleep Health & Lifestyle (374 rows)',
  accuracy: '89%',
  rocAuc: '0.7822',
} as const;

export function createEmptyScreeningForm(): ScreeningFormState {
  return {
    age: '',
    sleepDuration: '',
    physicalActivityLevel: '',
    dailySteps: '',
    qualityOfSleep: null,
    bmiCategory: null,
    systolicBP: '',
    diastolicBP: '',
    restingHeartRate: '',
    stressLevel: null,
    firstDegreeInsomnia: null,
    secondDegreeInsomnia: null,
    familyAnxietyDepression: null,
  };
}

export function validateScreeningForm(
  form: ScreeningFormState
): { errors: ValidationErrors; parsed: ParsedScreeningInputs | null } {
  const errors: ValidationErrors = {};

  // 01. Core Sleep & Lifestyle Inputs (required)
  const age = Number(form.age);
  if (form.age.trim() === '' || Number.isNaN(age) || age < 1 || age > 120) {
    errors.age = 'Enter a valid age (1–120 years).';
  }

  const sleepDuration = Number(form.sleepDuration);
  if (
    form.sleepDuration.trim() === '' ||
    Number.isNaN(sleepDuration) ||
    sleepDuration < 0 ||
    sleepDuration > 24
  ) {
    errors.sleepDuration = 'Enter nightly sleep duration (0–24 hrs).';
  }

  const physicalActivityLevel = Number(form.physicalActivityLevel);
  if (
    form.physicalActivityLevel.trim() === '' ||
    Number.isNaN(physicalActivityLevel) ||
    physicalActivityLevel < 0 ||
    physicalActivityLevel > 600
  ) {
    errors.physicalActivityLevel = 'Enter daily activity (0–600 mins).';
  }

  const dailySteps = Number(form.dailySteps);
  if (
    form.dailySteps.trim() === '' ||
    Number.isNaN(dailySteps) ||
    dailySteps < 0 ||
    dailySteps > 100000
  ) {
    errors.dailySteps = 'Enter daily steps (0–100,000).';
  }

  if (form.qualityOfSleep === null || form.qualityOfSleep < 1 || form.qualityOfSleep > 10) {
    errors.qualityOfSleep = 'Select a sleep quality rating (1–10).';
  }

  if (!form.bmiCategory) {
    errors.bmiCategory = 'Select a BMI category.';
  }

  // 02. Optional Health Readings (validate only when provided; blank -> imputed with dataset mean)
  const systolicBlank = form.systolicBP.trim() === '';
  let systolicBP: number = DATASET_MEANS.systolicBP;
  if (!systolicBlank) {
    systolicBP = Number(form.systolicBP);
    if (Number.isNaN(systolicBP) || systolicBP < 60 || systolicBP > 260) {
      errors.systolicBP = 'Enter systolic BP (60–260 mmHg) or leave blank.';
    }
  }

  const diastolicBlank = form.diastolicBP.trim() === '';
  let diastolicBP: number = DATASET_MEANS.diastolicBP;
  if (!diastolicBlank) {
    diastolicBP = Number(form.diastolicBP);
    if (Number.isNaN(diastolicBP) || diastolicBP < 30 || diastolicBP > 160) {
      errors.diastolicBP = 'Enter diastolic BP (30–160 mmHg) or leave blank.';
    }
  }

  if (
    !systolicBlank &&
    !diastolicBlank &&
    !errors.systolicBP &&
    !errors.diastolicBP &&
    diastolicBP >= systolicBP
  ) {
    errors.bloodPressure = 'Diastolic BP must be lower than systolic BP.';
  }

  const heartRateBlank = form.restingHeartRate.trim() === '';
  let restingHeartRate: number = DATASET_MEANS.restingHeartRate;
  if (!heartRateBlank) {
    restingHeartRate = Number(form.restingHeartRate);
    if (Number.isNaN(restingHeartRate) || restingHeartRate < 30 || restingHeartRate > 220) {
      errors.restingHeartRate = 'Enter heart rate (30–220 BPM) or leave blank.';
    }
  }

  const stressBlank = form.stressLevel === null;
  const stressLevel: number = stressBlank ? DATASET_MEANS.stressLevel : form.stressLevel!;

  // 03. Family History (required selection; "Not sure" is valid and neutral +0.0)
  if (!form.firstDegreeInsomnia) {
    errors.firstDegreeInsomnia = 'Select an option (choose "Not sure" if unknown).';
  }
  if (!form.secondDegreeInsomnia) {
    errors.secondDegreeInsomnia = 'Select an option (choose "Not sure" if unknown).';
  }
  if (!form.familyAnxietyDepression) {
    errors.familyAnxietyDepression = 'Select an option (choose "Not sure" if unknown).';
  }

  if (Object.keys(errors).length > 0) {
    return { errors, parsed: null };
  }

  return {
    errors: {},
    parsed: {
      age,
      sleepDuration,
      physicalActivityLevel,
      dailySteps,
      qualityOfSleep: form.qualityOfSleep!,
      bmiCategory: form.bmiCategory!,
      systolicBP,
      diastolicBP,
      restingHeartRate,
      stressLevel,
      imputed: {
        systolicBP: systolicBlank,
        diastolicBP: diastolicBlank,
        restingHeartRate: heartRateBlank,
        stressLevel: stressBlank,
      },
      firstDegreeInsomnia: form.firstDegreeInsomnia!,
      secondDegreeInsomnia: form.secondDegreeInsomnia!,
      familyAnxietyDepression: form.familyAnxietyDepression!,
    },
  };
}

function classifyBloodPressure(
  systolic: number,
  diastolic: number,
  anyImputed: boolean
): string {
  if (anyImputed) return 'Not fully provided (mean imputed)';
  if (systolic >= 140 || diastolic >= 90) return 'Stage 2 Hypertension';
  if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
    return 'Stage 1 Hypertension';
  }
  if (systolic >= 120 && systolic <= 129 && diastolic < 80) return 'Elevated BP';
  if (systolic < 90 || diastolic < 60) return 'Hypotensive Range';
  return 'Normotensive';
}

function sigmoid(logit: number): number {
  return 1 / (1 + Math.exp(-logit));
}

export function evaluateInsomniaRisk(inputs: ParsedScreeningInputs): ScreeningResult {
  // Standardized z-scores: any blank optional reading equals its dataset mean so z_i === 0
  const bmiScore =
    inputs.bmiCategory === 'Obese' ? 2 : inputs.bmiCategory === 'Overweight' ? 1 : 0;

  const zAge = (inputs.age - DATASET_MEANS.age) / DATASET_SDS.age;
  const zSleepDuration =
    (inputs.sleepDuration - DATASET_MEANS.sleepDuration) / DATASET_SDS.sleepDuration;
  const zSleepQuality =
    (inputs.qualityOfSleep - DATASET_MEANS.qualityOfSleep) / DATASET_SDS.qualityOfSleep;
  const zActivity =
    (inputs.physicalActivityLevel - DATASET_MEANS.physicalActivityLevel) /
    DATASET_SDS.physicalActivityLevel;
  const zSteps = (inputs.dailySteps - DATASET_MEANS.dailySteps) / DATASET_SDS.dailySteps;
  const zBmiScore = (bmiScore - DATASET_MEANS.bmiScore) / DATASET_SDS.bmiScore;

  const zSystolic = inputs.imputed.systolicBP
    ? 0
    : (inputs.systolicBP - DATASET_MEANS.systolicBP) / DATASET_SDS.systolicBP;
  const zDiastolic = inputs.imputed.diastolicBP
    ? 0
    : (inputs.diastolicBP - DATASET_MEANS.diastolicBP) / DATASET_SDS.diastolicBP;
  const zHeartRate = inputs.imputed.restingHeartRate
    ? 0
    : (inputs.restingHeartRate - DATASET_MEANS.restingHeartRate) /
      DATASET_SDS.restingHeartRate;
  const zStress = inputs.imputed.stressLevel
    ? 0
    : (inputs.stressLevel - DATASET_MEANS.stressLevel) / DATASET_SDS.stressLevel;

  // Exact trained scikit-learn Standardized Logistic Regression contributions (no clamping)
  const ageLogit = zAge * MODEL_COEFS.age;
  const sleepDurationLogit = zSleepDuration * MODEL_COEFS.sleepDuration;
  const sleepQualityLogit = zSleepQuality * MODEL_COEFS.qualityOfSleep;
  const activityLogit = zActivity * MODEL_COEFS.physicalActivityLevel;
  const stressLogit = zStress * MODEL_COEFS.stressLevel;
  const bmiLogit = zBmiScore * MODEL_COEFS.bmiScore;
  const systolicLogit = zSystolic * MODEL_COEFS.systolicBP;
  const diastolicLogit = zDiastolic * MODEL_COEFS.diastolicBP;
  const heartRateLogit = zHeartRate * MODEL_COEFS.restingHeartRate;
  const stepsLogit = zSteps * MODEL_COEFS.dailySteps;

  // Base Lifestyle & Health Risk (prior to Family History adjustment)
  const baseLogit =
    MODEL_INTERCEPT +
    ageLogit +
    sleepDurationLogit +
    sleepQualityLogit +
    activityLogit +
    stressLogit +
    bmiLogit +
    systolicLogit +
    diastolicLogit +
    heartRateLogit +
    stepsLogit;

  const baseLifestyleRisk = Math.max(0, Math.min(100, Math.round(sigmoid(baseLogit) * 100)));

  // 03. Family History Adjustment ("Not sure" / "None" / "No" -> strictly +0.0 neutral modifier)
  let familyAdjustmentLogit = 0.0;
  if (inputs.firstDegreeInsomnia === 'Multiple') {
    familyAdjustmentLogit += 1.4;
  } else if (inputs.firstDegreeInsomnia === 'One parent or sibling') {
    familyAdjustmentLogit += 0.8;
  }

  if (inputs.secondDegreeInsomnia === 'Yes') {
    familyAdjustmentLogit += 0.35;
  }

  if (inputs.familyAnxietyDepression === 'Yes') {
    familyAdjustmentLogit += 0.45;
  }

  const finalLogit = baseLogit + familyAdjustmentLogit;
  const riskProbability = Math.max(0, Math.min(100, Math.round(sigmoid(finalLogit) * 100)));
  const familyAdjustmentDelta = riskProbability - baseLifestyleRisk;

  // Exact Risk Tier Thresholds & Doctor Recommendations
  let riskTier: RiskTier;
  let doctorRecommendationTitle: string;
  let doctorRecommendation: string;

  if (riskProbability < 30) {
    riskTier = 'Low';
    doctorRecommendationTitle = 'Low Risk (< 30%)';
    doctorRecommendation =
      'No strong signs of insomnia. Doctor visit not needed—maintain good sleep habits.';
  } else if (riskProbability <= 60) {
    riskTier = 'Moderate';
    doctorRecommendationTitle = 'Moderate Risk (30%–60%)';
    doctorRecommendation =
      'Early signs detected. Consider consulting a doctor (General Physician) if sleep issues last more than 2 weeks.';
  } else {
    riskTier = 'High';
    doctorRecommendationTitle = 'High Risk (> 60%)';
    doctorRecommendation =
      'Significant insomnia indicators. Recommended to visit a doctor / sleep specialist for a proper evaluation.';
  }

  const familyHistoryUnknown =
    inputs.firstDegreeInsomnia === 'Not sure' ||
    inputs.secondDegreeInsomnia === 'Not sure' ||
    inputs.familyAnxietyDepression === 'Not sure';

  const anyOptionalImputed =
    inputs.imputed.systolicBP ||
    inputs.imputed.diastolicBP ||
    inputs.imputed.restingHeartRate ||
    inputs.imputed.stressLevel;

  const bloodPressureCategory = classifyBloodPressure(
    inputs.systolicBP,
    inputs.diastolicBP,
    inputs.imputed.systolicBP || inputs.imputed.diastolicBP
  );

  // Build Factor Impact list for Top Factor Impact Bar Chart
  const directionFor = (val: number): FactorImpact['direction'] =>
    val > 0.02 ? 'risk' : val < -0.02 ? 'protective' : 'neutral';

  const factors: FactorImpact[] = [
    {
      id: 'sleep-quality',
      label: 'Quality of Sleep',
      valueDisplay: `${inputs.qualityOfSleep} / 10`,
      impactLogit: Number(sleepQualityLogit.toFixed(2)),
      direction: directionFor(sleepQualityLogit),
    },
    {
      id: 'sleep-duration',
      label: 'Sleep Duration',
      valueDisplay: `${inputs.sleepDuration} hrs/night`,
      impactLogit: Number(sleepDurationLogit.toFixed(2)),
      direction: directionFor(sleepDurationLogit),
    },
    {
      id: 'bmi',
      label: 'BMI Category',
      valueDisplay: inputs.bmiCategory,
      impactLogit: Number(bmiLogit.toFixed(2)),
      direction: directionFor(bmiLogit),
    },
    {
      id: 'age',
      label: 'Age',
      valueDisplay: `${inputs.age} yrs`,
      impactLogit: Number(ageLogit.toFixed(2)),
      direction: directionFor(ageLogit),
    },
    {
      id: 'steps',
      label: 'Daily Steps',
      valueDisplay: `${inputs.dailySteps.toLocaleString()} steps`,
      impactLogit: Number(stepsLogit.toFixed(2)),
      direction: directionFor(stepsLogit),
    },
    {
      id: 'activity',
      label: 'Physical Activity',
      valueDisplay: `${inputs.physicalActivityLevel} mins/day`,
      impactLogit: Number(activityLogit.toFixed(2)),
      direction: directionFor(activityLogit),
    },
    {
      id: 'family-history',
      label: 'Family History',
      valueDisplay:
        familyAdjustmentLogit > 0
          ? 'Positive history'
          : familyHistoryUnknown
          ? 'Not sure (neutral)'
          : 'No history reported',
      impactLogit: Number(familyAdjustmentLogit.toFixed(2)),
      direction: directionFor(familyAdjustmentLogit),
    },
    {
      id: 'stress',
      label: 'Stress Level',
      valueDisplay: inputs.imputed.stressLevel
        ? `Blank (mean ${DATASET_MEANS.stressLevel})`
        : `${inputs.stressLevel} / 10`,
      impactLogit: Number(stressLogit.toFixed(2)),
      direction: directionFor(stressLogit),
      imputed: inputs.imputed.stressLevel,
    },
    {
      id: 'systolic-bp',
      label: 'Systolic BP',
      valueDisplay: inputs.imputed.systolicBP
        ? `Blank (mean ${DATASET_MEANS.systolicBP})`
        : `${inputs.systolicBP} mmHg`,
      impactLogit: Number(systolicLogit.toFixed(2)),
      direction: directionFor(systolicLogit),
      imputed: inputs.imputed.systolicBP,
    },
    {
      id: 'diastolic-bp',
      label: 'Diastolic BP',
      valueDisplay: inputs.imputed.diastolicBP
        ? `Blank (mean ${DATASET_MEANS.diastolicBP})`
        : `${inputs.diastolicBP} mmHg`,
      impactLogit: Number(diastolicLogit.toFixed(2)),
      direction: directionFor(diastolicLogit),
      imputed: inputs.imputed.diastolicBP,
    },
    {
      id: 'heart-rate',
      label: 'Heart Rate',
      valueDisplay: inputs.imputed.restingHeartRate
        ? `Blank (mean ${DATASET_MEANS.restingHeartRate})`
        : `${inputs.restingHeartRate} BPM`,
      impactLogit: Number(heartRateLogit.toFixed(2)),
      direction: directionFor(heartRateLogit),
      imputed: inputs.imputed.restingHeartRate,
    },
  ];

  // Prioritize active non-zero factors sorted by largest absolute contribution
  const topFactors = factors
    .filter((f) => !f.imputed)
    .sort((a, b) => Math.abs(b.impactLogit) - Math.abs(a.impactLogit))
    .slice(0, 6);

  return {
    riskProbability,
    baseLifestyleRisk,
    familyAdjustmentDelta,
    familyAdjustmentLogit: Number(familyAdjustmentLogit.toFixed(2)),
    riskTier,
    doctorRecommendation,
    doctorRecommendationTitle,
    bloodPressureCategory,
    topFactors,
    familyHistoryUnknown,
    anyOptionalImputed,
  };
}
