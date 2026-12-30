import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import type { ScreeningRecord } from '../types/screening';
import { MODEL_METADATA } from '../utils/triageEngine';

interface TriageReportPanelProps {
  latestRecord: ScreeningRecord | null;
  onViewHistory: () => void;
}

export function TriageReportPanel({
  latestRecord,
  onViewHistory,
}: TriageReportPanelProps) {
  if (!latestRecord) {
    return null;
  }

  const { result, inputs } = latestRecord;

  const tierMeta = {
    Low: {
      label: 'Low Risk',
      rangeLabel: '< 30%',
      textClass: 'text-emerald-300',
      borderClass: 'border-emerald-500/40',
      bgClass: 'bg-emerald-950/30',
      barClass: 'bg-emerald-500',
      Icon: CheckCircle2,
    },
    Moderate: {
      label: 'Moderate Risk',
      rangeLabel: '30%–60%',
      textClass: 'text-amber-300',
      borderClass: 'border-amber-500/40',
      bgClass: 'bg-amber-950/30',
      barClass: 'bg-amber-500',
      Icon: AlertTriangle,
    },
    High: {
      label: 'High Risk',
      rangeLabel: '> 60%',
      textClass: 'text-rose-300',
      borderClass: 'border-rose-500/40',
      bgClass: 'bg-rose-950/30',
      barClass: 'bg-rose-500',
      Icon: ShieldAlert,
    },
  }[result.riskTier];

  const TierIcon = tierMeta.Icon;

  const maxAbsLogit = Math.max(
    0.5,
    ...result.topFactors.map((f) => Math.abs(f.impactLogit))
  );

  const formattedDate = new Date(latestRecord.createdAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <section
      aria-label="Final screening result"
      className="w-full rounded-xl border border-teal-500/35 bg-slate-900/70 p-6 lg:p-8 space-y-8"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-teal-400">
            Final Result · {formattedDate}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50">
            Insomnia Risk Evaluation
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-400">Saved to Screening History</span>
          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-teal-300 whitespace-nowrap transition-colors hover:border-teal-500/50 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <span>View Screening History</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Primary Row: Risk Probability + Base/Family Split & Doctor Recommendation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Risk Probability & Split */}
        <div
          className={`rounded-xl border ${tierMeta.borderClass} ${tierMeta.bgClass} p-6 lg:col-span-5 flex flex-col justify-between gap-6`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <TierIcon
                className={`mt-0.5 h-6 w-6 shrink-0 ${tierMeta.textClass}`}
                aria-hidden="true"
              />
              <div>
                <p className={`font-display text-xl font-semibold ${tierMeta.textClass}`}>
                  {tierMeta.label}
                </p>
                <p className="mt-0.5 font-mono-tabular text-xs text-slate-300">
                  Threshold {tierMeta.rangeLabel}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-slate-300">Risk Probability</p>
              <p className="font-mono-tabular text-4xl font-semibold tracking-tight text-slate-50">
                {result.riskProbability}%
              </p>
            </div>
          </div>

          {/* Probability Bar */}
          <div className="space-y-1.5">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/90">
              <div
                className={`h-full rounded-full transition-all duration-300 ${tierMeta.barClass}`}
                style={{ width: `${result.riskProbability}%` }}
              />
            </div>
            <div className="flex justify-between font-mono-tabular text-[11px] text-slate-400">
              <span>0%</span>
              <span>30%</span>
              <span>60%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Split between Base Lifestyle Risk and Family History Adjustment */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-800/70 pt-4">
            <div>
              <p className="text-xs text-slate-400">Base Lifestyle Risk</p>
              <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-100">
                {result.baseLifestyleRisk}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Family History Adjustment</p>
              <p
                className={`mt-1 font-mono-tabular text-xl font-semibold ${
                  result.familyAdjustmentDelta > 0 ? 'text-rose-300' : 'text-slate-200'
                }`}
              >
                {result.familyAdjustmentDelta > 0
                  ? `+${result.familyAdjustmentDelta}%`
                  : '+0%'}
              </p>
              <p className="font-mono-tabular text-[11px] text-slate-400">
                logit {result.familyAdjustmentLogit >= 0 ? '+' : ''}
                {result.familyAdjustmentLogit.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Clear Doctor Recommendation Card */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
              <Stethoscope className="h-5 w-5 text-teal-400" aria-hidden="true" />
              <h3 className="font-display">Doctor Recommendation</h3>
            </div>
            <p className="mt-3 text-base leading-relaxed text-slate-100">
              {result.doctorRecommendation}
            </p>
          </div>

          {/* Transparent Data Notes */}
          <div className="space-y-2 border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-400">
            {result.familyHistoryUnknown && (
              <p>
                Family history marked &ldquo;Not sure&rdquo;—applied as a neutral +0.0 modifier
                based on your current sleep and health metrics.
              </p>
            )}
            {result.anyOptionalImputed && (
              <p>
                Blank optional readings (
                {[
                  inputs.imputed.systolicBP && 'Systolic BP',
                  inputs.imputed.diastolicBP && 'Diastolic BP',
                  inputs.imputed.restingHeartRate && 'Heart Rate',
                  inputs.imputed.stressLevel && 'Stress Level',
                ]
                  .filter(Boolean)
                  .join(', ')}
                ) were automatically imputed with dataset means (z = 0, neutral impact).
              </p>
            )}
            {!result.familyHistoryUnknown && !result.anyOptionalImputed && (
              <p>
                All core lifestyle metrics, optional health readings, and family history inputs
                were provided directly for this evaluation.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Top Factor Impact Bar Chart */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-teal-400" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-slate-100">
              Top Factor Impact Chart
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" aria-hidden="true" />
              <span>Increased risk (+)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
              <span>Decreased risk (−)</span>
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-x-8">
          {result.topFactors.map((factor) => {
            const widthPct = Math.max(
              6,
              Math.round((Math.abs(factor.impactLogit) / maxAbsLogit) * 100)
            );
            const isRisk = factor.direction === 'risk';
            const isProtective = factor.direction === 'protective';

            return (
              <div key={factor.id}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-medium text-slate-200 whitespace-nowrap">
                      {factor.label}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-400 truncate">
                      {factor.valueDisplay}
                    </span>
                  </div>
                  <span
                    className={`font-mono-tabular font-semibold shrink-0 ${
                      isRisk
                        ? 'text-rose-400'
                        : isProtective
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {factor.impactLogit > 0
                      ? `+${factor.impactLogit.toFixed(2)}`
                      : factor.impactLogit.toFixed(2)}
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isRisk
                        ? 'bg-rose-500'
                        : isProtective
                        ? 'bg-emerald-500'
                        : 'bg-slate-600'
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact ML Model Details Badge */}
      <div className="flex justify-center pt-1">
        <div className="rounded-lg border border-slate-800 bg-slate-950/75 px-4 py-2 text-center text-xs text-slate-400">
          <span className="font-medium text-slate-300">Algorithm:</span>{' '}
          {MODEL_METADATA.algorithm}
          <span className="mx-2 text-slate-600" aria-hidden="true">
            |
          </span>
          <span className="font-medium text-slate-300">Dataset:</span>{' '}
          {MODEL_METADATA.dataset}
          <span className="mx-2 text-slate-600" aria-hidden="true">
            |
          </span>
          <span className="font-medium text-slate-300">Accuracy:</span>{' '}
          <span className="font-mono-tabular text-slate-200">{MODEL_METADATA.accuracy}</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">
            |
          </span>
          <span className="font-medium text-slate-300">ROC-AUC:</span>{' '}
          <span className="font-mono-tabular text-slate-200">{MODEL_METADATA.rocAuc}</span>
        </div>
      </div>
    </section>
  );
}
