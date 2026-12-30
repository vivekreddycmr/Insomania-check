import {
  Activity,
  AlertCircle,
  HeartPulse,
  RotateCcw,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import type {
  BMICategory,
  FirstDegreeHistory,
  ScreeningFormState,
  ValidationErrors,
  YesNoUnknown,
} from '../types/screening';
import { DATASET_MEANS } from '../utils/triageEngine';

interface ScreeningFormProps {
  form: ScreeningFormState;
  errors: ValidationErrors;
  onChange: <K extends keyof ScreeningFormState>(
    field: K,
    value: ScreeningFormState[K]
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
}

const FIRST_DEGREE_OPTIONS: FirstDegreeHistory[] = [
  'None',
  'One parent or sibling',
  'Multiple',
  'Not sure',
];

const YES_NO_UNKNOWN_OPTIONS: YesNoUnknown[] = ['Yes', 'No', 'Not sure'];

const BMI_OPTIONS: BMICategory[] = ['Normal', 'Overweight', 'Obese'];

const SCALE_1_TO_10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function ScreeningForm({
  form,
  errors,
  onChange,
  onSubmit,
  onReset,
}: ScreeningFormProps) {
  const errorEntries = Object.entries(errors).filter(([, msg]) => Boolean(msg));

  const row1HasError = Boolean(
    errors.age || errors.sleepDuration || errors.physicalActivityLevel || errors.dailySteps
  );

  const optionalRowHasError = Boolean(
    errors.systolicBP || errors.diastolicBP || errors.restingHeartRate || errors.bloodPressure
  );

  const inputBaseClass =
    'h-11 w-full rounded-lg border bg-slate-950/75 px-4 text-base text-slate-100 placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/70 focus:border-teal-500';

  const getBorderClass = (hasError?: string) =>
    hasError ? 'border-rose-500/80' : 'border-slate-700/80 hover:border-slate-600';

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {/* Clean Page Header */}
      <div className="border-b border-slate-800/90 pb-6">
        <p className="text-xs font-medium text-teal-400">
          Insomnia Risk Screening · Standardized Logistic Regression
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl text-balance">
          Insomnia Self-Check
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          Enter your core sleep and lifestyle habits below. Optional health readings can be left
          blank if unknown—blank values automatically use neutral dataset means so you never have
          to guess.
        </p>
      </div>

      {/* 01. Core Sleep & Lifestyle Inputs */}
      <section
        aria-labelledby="section-core"
        className="rounded-xl border border-teal-500/35 bg-slate-900/70 p-6 lg:p-8"
      >
        <div className="mb-6 flex items-start gap-3.5 border-b border-slate-800/90 pb-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-teal-500/30 bg-teal-500/10 text-teal-300">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="section-core"
              className="font-display text-lg font-semibold tracking-tight text-slate-50"
            >
              01. Core Sleep &amp; Lifestyle Inputs
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Primary required inputs used to calculate your baseline insomnia risk probability.
            </p>
          </div>
        </div>

        <div className="space-y-7">
          {/* 4-Column Aligned Numeric Row */}
          <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="age"
                className="mb-2 block text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Age <span className="text-xs font-normal text-slate-400">(years)</span>
              </label>
              <input
                id="age"
                type="number"
                min={1}
                max={120}
                step={1}
                value={form.age}
                onChange={(e) => onChange('age', e.target.value)}
                placeholder="e.g., 38"
                className={`${inputBaseClass} font-mono-tabular ${getBorderClass(errors.age)}`}
              />
              {row1HasError && (
                <p className="mt-1.5 min-h-[1.125rem] text-xs text-rose-400">
                  {errors.age ?? ''}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="sleepDuration"
                className="mb-2 block text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Sleep Duration{' '}
                <span className="text-xs font-normal text-slate-400">(hrs/night)</span>
              </label>
              <input
                id="sleepDuration"
                type="number"
                min={0}
                max={24}
                step={0.1}
                value={form.sleepDuration}
                onChange={(e) => onChange('sleepDuration', e.target.value)}
                placeholder="e.g., 6.5"
                className={`${inputBaseClass} font-mono-tabular ${getBorderClass(
                  errors.sleepDuration
                )}`}
              />
              {row1HasError && (
                <p className="mt-1.5 min-h-[1.125rem] text-xs text-rose-400">
                  {errors.sleepDuration ?? ''}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="physicalActivityLevel"
                className="mb-2 block text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Physical Activity{' '}
                <span className="text-xs font-normal text-slate-400">(mins/day)</span>
              </label>
              <input
                id="physicalActivityLevel"
                type="number"
                min={0}
                max={600}
                step={1}
                value={form.physicalActivityLevel}
                onChange={(e) => onChange('physicalActivityLevel', e.target.value)}
                placeholder="e.g., 45"
                className={`${inputBaseClass} font-mono-tabular ${getBorderClass(
                  errors.physicalActivityLevel
                )}`}
              />
              {row1HasError && (
                <p className="mt-1.5 min-h-[1.125rem] text-xs text-rose-400">
                  {errors.physicalActivityLevel ?? ''}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="dailySteps"
                className="mb-2 block text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Daily Steps
              </label>
              <input
                id="dailySteps"
                type="number"
                min={0}
                max={100000}
                step={1}
                value={form.dailySteps}
                onChange={(e) => onChange('dailySteps', e.target.value)}
                placeholder="e.g., 7000"
                className={`${inputBaseClass} font-mono-tabular ${getBorderClass(
                  errors.dailySteps
                )}`}
              />
              {row1HasError && (
                <p className="mt-1.5 min-h-[1.125rem] text-xs text-rose-400">
                  {errors.dailySteps ?? ''}
                </p>
              )}
            </div>
          </div>

          {/* Quality of Sleep Slider + BMI Category */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Quality of Sleep (1–10 Slider) */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-5 lg:col-span-7">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="qualityOfSleep"
                  className="text-sm font-medium text-slate-200 whitespace-nowrap"
                >
                  Quality of Sleep{' '}
                  <span className="text-xs font-normal text-slate-400">(1–10)</span>
                </label>
                <span className="font-mono-tabular text-sm font-semibold text-teal-300">
                  {form.qualityOfSleep !== null
                    ? `${form.qualityOfSleep} / 10`
                    : 'Not rated'}
                </span>
              </div>

              <input
                id="qualityOfSleep"
                type="range"
                min={1}
                max={10}
                step={1}
                value={form.qualityOfSleep ?? 5}
                onChange={(e) => onChange('qualityOfSleep', Number(e.target.value))}
                onPointerDown={(e) => {
                  if (form.qualityOfSleep === null) {
                    onChange(
                      'qualityOfSleep',
                      Number((e.target as HTMLInputElement).value)
                    );
                  }
                }}
                style={{
                  background:
                    form.qualityOfSleep !== null
                      ? `linear-gradient(to right, #14b8a6 ${
                          ((form.qualityOfSleep - 1) / 9) * 100
                        }%, #1e293b ${((form.qualityOfSleep - 1) / 9) * 100}%)`
                      : '#1e293b',
                }}
                className={`clinical-slider w-full cursor-pointer ${
                  form.qualityOfSleep === null ? 'slider-unset' : ''
                }`}
              />

              <div className="mt-3 flex items-center justify-between gap-1">
                {SCALE_1_TO_10.map((num) => {
                  const active = form.qualityOfSleep === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onChange('qualityOfSleep', num)}
                      className={`h-8 flex-1 rounded text-xs font-mono-tabular transition-colors ${
                        active
                          ? 'bg-teal-500/25 text-teal-200 font-semibold'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-slate-500">
                <span>1 · Very Poor</span>
                <span>10 · Restorative</span>
              </div>
              {errors.qualityOfSleep && (
                <p className="mt-2 text-xs text-rose-400">{errors.qualityOfSleep}</p>
              )}
            </div>

            {/* BMI Category */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-5 lg:col-span-5">
              <span className="mb-3 block text-sm font-medium text-slate-200 whitespace-nowrap">
                BMI Category
              </span>
              <div
                role="radiogroup"
                aria-label="BMI Category"
                className="grid grid-cols-3 gap-2.5"
              >
                {BMI_OPTIONS.map((category) => {
                  const selected = form.bmiCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onChange('bmiCategory', category)}
                      className={`h-11 rounded-lg border px-3 text-center text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                        selected
                          ? 'border-teal-500 bg-teal-500/15 text-teal-200'
                          : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Normal (18.5–24.9) · Overweight (25.0–29.9) · Obese (30.0+)
              </p>
              {errors.bmiCategory && (
                <p className="mt-2 text-xs text-rose-400">{errors.bmiCategory}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 02. Optional Health Readings (leave blank if unknown) */}
      <section
        aria-labelledby="section-optional"
        className="rounded-xl border border-slate-800 bg-slate-900/55 p-6 lg:p-8"
      >
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="flex items-start gap-3">
            <HeartPulse
              className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400"
              aria-hidden="true"
            />
            <div>
              <h2
                id="section-optional"
                className="font-display text-base font-semibold text-slate-100"
              >
                02. Optional Health Readings{' '}
                <span className="font-normal text-slate-400">
                  (leave blank if unknown)
                </span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Any blank field is automatically imputed with its dataset mean (z = 0) so it has a
                neutral effect on your score.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* 3-Column Aligned BP & Heart Rate */}
          <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="systolicBP"
                className="mb-2 block text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Systolic BP <span className="text-xs font-normal text-slate-400">(mmHg)</span>
              </label>
              <input
                id="systolicBP"
                type="number"
                min={60}
                max={260}
                step={1}
                value={form.systolicBP}
                onChange={(e) => onChange('systolicBP', e.target.value)}
                placeholder={`Optional (mean ${DATASET_MEANS.systolicBP})`}
                className={`${inputBaseClass} font-mono-tabular ${getBorderClass(
                  errors.systolicBP || errors.bloodPressure
                )}`}
              />
              {optionalRowHasError && (
                <p className="mt-1.5 min-h-[1.125rem] text-xs text-rose-400">
                  {errors.systolicBP ?? ''}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="diastolicBP"
                className="mb-2 block text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Diastolic BP <span className="text-xs font-normal text-slate-400">(mmHg)</span>
              </label>
              <input
                id="diastolicBP"
                type="number"
                min={30}
                max={160}
                step={1}
                value={form.diastolicBP}
                onChange={(e) => onChange('diastolicBP', e.target.value)}
                placeholder={`Optional (mean ${DATASET_MEANS.diastolicBP})`}
                className={`${inputBaseClass} font-mono-tabular ${getBorderClass(
                  errors.diastolicBP || errors.bloodPressure
                )}`}
              />
              {optionalRowHasError && (
                <p className="mt-1.5 min-h-[1.125rem] text-xs text-rose-400">
                  {errors.diastolicBP ?? ''}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="restingHeartRate"
                className="mb-2 block text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Heart Rate <span className="text-xs font-normal text-slate-400">(BPM)</span>
              </label>
              <input
                id="restingHeartRate"
                type="number"
                min={30}
                max={220}
                step={1}
                value={form.restingHeartRate}
                onChange={(e) => onChange('restingHeartRate', e.target.value)}
                placeholder={`Optional (mean ${DATASET_MEANS.restingHeartRate})`}
                className={`${inputBaseClass} font-mono-tabular ${getBorderClass(
                  errors.restingHeartRate
                )}`}
              />
              {optionalRowHasError && (
                <p className="mt-1.5 min-h-[1.125rem] text-xs text-rose-400">
                  {errors.restingHeartRate ?? ''}
                </p>
              )}
            </div>
          </div>

          {errors.bloodPressure && (
            <p className="text-xs text-rose-400">{errors.bloodPressure}</p>
          )}

          {/* Optional Stress Level (1–10) */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="stressLevel"
                className="text-sm font-medium text-slate-200 whitespace-nowrap"
              >
                Stress Level{' '}
                <span className="text-xs font-normal text-slate-400">
                  (1–10 · optional)
                </span>
              </label>

              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-sm font-semibold text-indigo-300">
                  {form.stressLevel !== null
                    ? `${form.stressLevel} / 10`
                    : `Blank (mean ${DATASET_MEANS.stressLevel})`}
                </span>
                {form.stressLevel !== null && (
                  <button
                    type="button"
                    onClick={() => onChange('stressLevel', null)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            <input
              id="stressLevel"
              type="range"
              min={1}
              max={10}
              step={1}
              value={form.stressLevel ?? 5}
              onChange={(e) => onChange('stressLevel', Number(e.target.value))}
              onPointerDown={(e) => {
                if (form.stressLevel === null) {
                  onChange(
                    'stressLevel',
                    Number((e.target as HTMLInputElement).value)
                  );
                }
              }}
              style={{
                background:
                  form.stressLevel !== null
                    ? `linear-gradient(to right, #6366f1 ${
                        ((form.stressLevel - 1) / 9) * 100
                      }%, #1e293b ${((form.stressLevel - 1) / 9) * 100}%)`
                    : '#1e293b',
              }}
              className={`clinical-slider w-full cursor-pointer ${
                form.stressLevel === null ? 'slider-unset' : ''
              }`}
            />

            <div className="mt-3 flex items-center justify-between gap-1">
              {SCALE_1_TO_10.map((num) => {
                const active = form.stressLevel === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onChange('stressLevel', num)}
                    className={`h-8 flex-1 rounded text-xs font-mono-tabular transition-colors ${
                      active
                        ? 'bg-indigo-500/25 text-indigo-200 font-semibold'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-slate-500">
              <span>1 · Minimal Stress</span>
              <span>10 · Severe Distress</span>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Family History (with "Not sure" options) */}
      <section
        aria-labelledby="section-family"
        className="rounded-xl border border-slate-800 bg-slate-900/55 p-6 lg:p-8"
      >
        <div className="mb-6 flex items-start gap-3 border-b border-slate-800/80 pb-5">
          <Users className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <div>
            <h2
              id="section-family"
              className="font-display text-base font-semibold text-slate-100"
            >
              03. Family History
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Select &ldquo;Not sure&rdquo; for any question you don&rsquo;t know—it is treated as
              a neutral +0.0 modifier with no penalty.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* First-degree relatives with insomnia */}
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-200">
              First-degree relatives with insomnia
            </span>
            <p className="mb-2.5 text-xs text-slate-400">
              Biological parents, full siblings, or children.
            </p>
            <div
              role="radiogroup"
              aria-label="First-degree relatives with insomnia"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {FIRST_DEGREE_OPTIONS.map((option) => {
                const selected = form.firstDegreeInsomnia === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange('firstDegreeInsomnia', option)}
                    className={`h-11 rounded-lg border px-4 text-center text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                      selected
                        ? 'border-teal-500 bg-teal-500/15 text-teal-200'
                        : 'border-slate-700/80 bg-slate-950/70 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {errors.firstDegreeInsomnia && (
              <p className="mt-1.5 text-xs text-rose-400">{errors.firstDegreeInsomnia}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Second-degree relatives with insomnia */}
            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-200">
                Second-degree relatives with insomnia
              </span>
              <p className="mb-2.5 text-xs text-slate-400">
                Grandparents, aunts, uncles, or half-siblings.
              </p>
              <div
                role="radiogroup"
                aria-label="Second-degree relatives with insomnia"
                className="grid grid-cols-3 gap-2.5"
              >
                {YES_NO_UNKNOWN_OPTIONS.map((option) => {
                  const selected = form.secondDegreeInsomnia === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onChange('secondDegreeInsomnia', option)}
                      className={`h-11 rounded-lg border px-4 text-center text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                        selected
                          ? 'border-teal-500 bg-teal-500/15 text-teal-200'
                          : 'border-slate-700/80 bg-slate-950/70 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {errors.secondDegreeInsomnia && (
                <p className="mt-1.5 text-xs text-rose-400">{errors.secondDegreeInsomnia}</p>
              )}
            </div>

            {/* Family history of anxiety or depression */}
            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-200">
                Family history of anxiety or depression
              </span>
              <p className="mb-2.5 text-xs text-slate-400">
                Biological relatives with diagnosed anxiety or depression.
              </p>
              <div
                role="radiogroup"
                aria-label="Family history of anxiety or depression"
                className="grid grid-cols-3 gap-2.5"
              >
                {YES_NO_UNKNOWN_OPTIONS.map((option) => {
                  const selected = form.familyAnxietyDepression === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onChange('familyAnxietyDepression', option)}
                      className={`h-11 rounded-lg border px-4 text-center text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                        selected
                          ? 'border-teal-500 bg-teal-500/15 text-teal-200'
                          : 'border-slate-700/80 bg-slate-950/70 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {errors.familyAnxietyDepression && (
                <p className="mt-1.5 text-xs text-rose-400">
                  {errors.familyAnxietyDepression}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Validation Alert */}
      {errorEntries.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <p className="font-medium">
            Complete {errorEntries.length} required{' '}
            {errorEntries.length === 1 ? 'field' : 'fields'} before running the check.
          </p>
        </div>
      )}

      {/* Centered Run Insomnia Check CTA */}
      <div className="flex flex-col items-center justify-center gap-3 pt-2">
        <button
          type="submit"
          className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-teal-600 px-8 text-base font-semibold text-white whitespace-nowrap transition-colors hover:bg-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          <Stethoscope className="h-5 w-5" aria-hidden="true" />
          <span>Run Insomnia Check</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 rounded-sm px-2 py-1"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Form</span>
        </button>
      </div>
    </form>
  );
}
