export type AppTab = 'self-check' | 'history';

export type FirstDegreeHistory = 'None' | 'One parent or sibling' | 'Multiple' | 'Not sure';

export type YesNoUnknown = 'Yes' | 'No' | 'Not sure';

export type BMICategory = 'Normal' | 'Overweight' | 'Obese';

export type RiskTier = 'Low' | 'Moderate' | 'High';

export interface ScreeningFormState {
  // 01. Core Sleep & Lifestyle Inputs (required)
  age: string;
  sleepDuration: string;
  physicalActivityLevel: string;
  dailySteps: string;
  qualityOfSleep: number | null;
  bmiCategory: BMICategory | null;

  // 02. Optional Health Readings (leave blank if unknown -> auto-imputed with dataset mean)
  systolicBP: string;
  diastolicBP: string;
  restingHeartRate: string;
  stressLevel: number | null;

  // 03. Family History ("Not sure" -> neutral +0.0 logit modifier)
  firstDegreeInsomnia: FirstDegreeHistory | null;
  secondDegreeInsomnia: YesNoUnknown | null;
  familyAnxietyDepression: YesNoUnknown | null;
}

export interface ImputedFlags {
  systolicBP: boolean;
  diastolicBP: boolean;
  restingHeartRate: boolean;
  stressLevel: boolean;
}

export interface ParsedScreeningInputs {
  age: number;
  sleepDuration: number;
  physicalActivityLevel: number;
  dailySteps: number;
  qualityOfSleep: number;
  bmiCategory: BMICategory;

  systolicBP: number;
  diastolicBP: number;
  restingHeartRate: number;
  stressLevel: number;
  imputed: ImputedFlags;

  firstDegreeInsomnia: FirstDegreeHistory;
  secondDegreeInsomnia: YesNoUnknown;
  familyAnxietyDepression: YesNoUnknown;
}

export interface FactorImpact {
  id: string;
  label: string;
  valueDisplay: string;
  impactLogit: number;
  direction: 'risk' | 'protective' | 'neutral';
  imputed?: boolean;
}

export interface ScreeningResult {
  riskProbability: number; // Final adjusted probability (%) 0-100
  baseLifestyleRisk: number; // Base Lifestyle Risk (%) prior to family history adjustment
  familyAdjustmentDelta: number; // Signed percentage point delta (adjusted - base)
  familyAdjustmentLogit: number; // Neutral +0.0 when none/no/not sure
  riskTier: RiskTier;
  doctorRecommendation: string;
  doctorRecommendationTitle: string;
  bloodPressureCategory: string;
  topFactors: FactorImpact[];
  familyHistoryUnknown: boolean;
  anyOptionalImputed: boolean;
}

export interface ScreeningRecord {
  id: string;
  createdAt: string;
  inputs: ParsedScreeningInputs;
  result: ScreeningResult;
}

export type ValidationErrors = Partial<
  Record<keyof ScreeningFormState | 'bloodPressure', string>
>;
