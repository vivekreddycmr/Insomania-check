import { Fragment, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type { RiskTier, ScreeningRecord } from '../types/screening';

interface ScreeningLogViewProps {
  records: ScreeningRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onGoToSelfCheck: () => void;
}

export function ScreeningLogView({
  records,
  onDeleteRecord,
  onClearAll,
  onGoToSelfCheck,
}: ScreeningLogViewProps) {
  const [riskFilter, setRiskFilter] = useState<'All' | RiskTier>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const counts = useMemo(() => {
    return {
      total: records.length,
      high: records.filter((r) => r.result.riskTier === 'High').length,
      moderate: records.filter((r) => r.result.riskTier === 'Moderate').length,
      low: records.filter((r) => r.result.riskTier === 'Low').length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (riskFilter === 'All') return records;
    return records.filter((rec) => rec.result.riskTier === riskFilter);
  }, [records, riskFilter]);

  const handleExportCsv = () => {
    if (records.length === 0) return;

    const headers = [
      'ID',
      'Date',
      'Age',
      'Sleep Duration (hrs)',
      'Quality of Sleep (1-10)',
      'Physical Activity (mins/day)',
      'Daily Steps',
      'BMI Category',
      'Systolic BP (mmHg)',
      'Systolic Imputed',
      'Diastolic BP (mmHg)',
      'Diastolic Imputed',
      'Heart Rate (BPM)',
      'Heart Rate Imputed',
      'Stress Level (1-10)',
      'Stress Imputed',
      'First-Degree Insomnia',
      'Second-Degree Insomnia',
      'Family Anxiety or Depression',
      'Base Lifestyle Risk (%)',
      'Family Adjustment (%)',
      'Final Risk Probability (%)',
      'Risk Tier',
      'Doctor Recommendation',
    ];

    const escapeCell = (val: string | number | boolean) => {
      const s = String(val);
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const rows = records.map((r) =>
      [
        r.id,
        r.createdAt,
        r.inputs.age,
        r.inputs.sleepDuration,
        r.inputs.qualityOfSleep,
        r.inputs.physicalActivityLevel,
        r.inputs.dailySteps,
        r.inputs.bmiCategory,
        r.inputs.systolicBP,
        r.inputs.imputed.systolicBP,
        r.inputs.diastolicBP,
        r.inputs.imputed.diastolicBP,
        r.inputs.restingHeartRate,
        r.inputs.imputed.restingHeartRate,
        r.inputs.stressLevel,
        r.inputs.imputed.stressLevel,
        r.inputs.firstDegreeInsomnia,
        r.inputs.secondDegreeInsomnia,
        r.inputs.familyAnxietyDepression,
        r.result.baseLifestyleRisk,
        r.result.familyAdjustmentDelta,
        r.result.riskProbability,
        r.result.riskTier,
        r.result.doctorRecommendation,
      ]
        .map(escapeCell)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `somniaguard-screening-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (records.length === 0) {
    return (
      <section
        aria-label="Empty screening history"
        className="rounded-xl border border-slate-800 bg-slate-900/55 px-6 py-20 text-center"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-teal-400">
          <ClipboardList className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-xl font-semibold text-slate-100">
          No Screening History Yet
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          Your local history starts completely empty with zero sample records. Run an insomnia
          self-check to save and compare results here.
        </p>
        <button
          type="button"
          onClick={onGoToSelfCheck}
          className="mt-7 rounded-lg bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          Go to Self-Check
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Screening history" className="space-y-6">
      {/* Header & Summary Counts */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-medium text-teal-400">Local Browser Storage</p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50">
              Screening History
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors hover:border-slate-600 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export to CSV</span>
            </button>

            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-950/20 px-4 py-2 text-xs font-medium text-rose-300 whitespace-nowrap transition-colors hover:border-rose-500/60 hover:bg-rose-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClearAll(false);
                    setExpandedId(null);
                  }}
                  className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-rose-500"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 whitespace-nowrap hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-5 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-400">Total Checks</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-100">
              {counts.total}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">High Risk (&gt; 60%)</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-rose-400">
              {counts.high}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Moderate (30%–60%)</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-amber-400">
              {counts.moderate}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Low Risk (&lt; 30%)</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-emerald-400">
              {counts.low}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1">
          {(['All', 'High', 'Moderate', 'Low'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setRiskFilter(tier)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                riskFilter === tier
                  ? 'bg-slate-800 text-teal-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tier === 'All' ? 'All Results' : `${tier} Risk`}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/55">
        {filteredRecords.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            No saved records match this risk filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-xs font-medium text-slate-400">
                  <th className="py-3 pl-5 pr-3">Date</th>
                  <th className="px-3 py-3 text-right">Age / BMI</th>
                  <th className="px-3 py-3 text-right">Sleep</th>
                  <th className="px-3 py-3 text-right">Base Risk</th>
                  <th className="px-3 py-3 text-right">Family Adj.</th>
                  <th className="px-3 py-3 text-right">Final Prob.</th>
                  <th className="px-3 py-3">Risk Tier</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredRecords.map((rec) => {
                  const isExpanded = expandedId === rec.id;
                  const TierIcon =
                    rec.result.riskTier === 'High'
                      ? ShieldAlert
                      : rec.result.riskTier === 'Moderate'
                      ? AlertTriangle
                      : CheckCircle2;
                  const tierColor =
                    rec.result.riskTier === 'High'
                      ? 'text-rose-400'
                      : rec.result.riskTier === 'Moderate'
                      ? 'text-amber-400'
                      : 'text-emerald-400';

                  const dateText = new Date(rec.createdAt).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  });

                  return (
                    <Fragment key={rec.id}>
                      <tr className="transition-colors hover:bg-slate-800/35">
                        <td className="py-3.5 pl-5 pr-3 font-mono-tabular text-xs text-slate-200 whitespace-nowrap">
                          {dateText}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
                          {rec.inputs.age}y · {rec.inputs.bmiCategory}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono-tabular text-xs text-slate-200 whitespace-nowrap">
                          {rec.inputs.sleepDuration}h · {rec.inputs.qualityOfSleep}/10
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
                          {rec.result.baseLifestyleRisk}%
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
                          {rec.result.familyAdjustmentDelta > 0
                            ? `+${rec.result.familyAdjustmentDelta}%`
                            : '+0%'}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-slate-100 whitespace-nowrap">
                          {rec.result.riskProbability}%
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${tierColor}`}
                          >
                            <TierIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{rec.result.riskTier} Risk</span>
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                              aria-expanded={isExpanded}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
                            >
                              <span>{isExpanded ? 'Hide' : 'Details'}</span>
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(rec.id)}
                              aria-label="Delete screening record"
                              className="inline-flex items-center gap-1 rounded-md border border-slate-800 px-2 py-1 text-xs text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-950/40 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-slate-950/55">
                          <td colSpan={8} className="border-t border-slate-800/70 px-6 py-5">
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                              <div>
                                <h4 className="text-xs font-medium text-slate-400">
                                  Core &amp; Optional Health Inputs
                                </h4>
                                <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                                  <dt className="text-slate-400">Physical Activity</dt>
                                  <dd className="font-mono-tabular text-slate-200">
                                    {rec.inputs.physicalActivityLevel} mins/day
                                  </dd>
                                  <dt className="text-slate-400">Daily Steps</dt>
                                  <dd className="font-mono-tabular text-slate-200">
                                    {rec.inputs.dailySteps.toLocaleString()}
                                  </dd>
                                  <dt className="text-slate-400">Systolic BP</dt>
                                  <dd className="font-mono-tabular text-slate-200">
                                    {rec.inputs.imputed.systolicBP
                                      ? `Mean (${rec.inputs.systolicBP})`
                                      : `${rec.inputs.systolicBP} mmHg`}
                                  </dd>
                                  <dt className="text-slate-400">Diastolic BP</dt>
                                  <dd className="font-mono-tabular text-slate-200">
                                    {rec.inputs.imputed.diastolicBP
                                      ? `Mean (${rec.inputs.diastolicBP})`
                                      : `${rec.inputs.diastolicBP} mmHg`}
                                  </dd>
                                  <dt className="text-slate-400">Heart Rate</dt>
                                  <dd className="font-mono-tabular text-slate-200">
                                    {rec.inputs.imputed.restingHeartRate
                                      ? `Mean (${rec.inputs.restingHeartRate})`
                                      : `${rec.inputs.restingHeartRate} BPM`}
                                  </dd>
                                  <dt className="text-slate-400">Stress Level</dt>
                                  <dd className="font-mono-tabular text-slate-200">
                                    {rec.inputs.imputed.stressLevel
                                      ? `Mean (${rec.inputs.stressLevel})`
                                      : `${rec.inputs.stressLevel} / 10`}
                                  </dd>
                                </dl>
                              </div>

                              <div>
                                <h4 className="text-xs font-medium text-slate-400">
                                  Family History
                                </h4>
                                <dl className="mt-2.5 space-y-2 text-xs">
                                  <div className="flex justify-between gap-2">
                                    <dt className="text-slate-400">First-Degree Insomnia</dt>
                                    <dd className="text-slate-200">
                                      {rec.inputs.firstDegreeInsomnia}
                                    </dd>
                                  </div>
                                  <div className="flex justify-between gap-2">
                                    <dt className="text-slate-400">Second-Degree Insomnia</dt>
                                    <dd className="text-slate-200">
                                      {rec.inputs.secondDegreeInsomnia}
                                    </dd>
                                  </div>
                                  <div className="flex justify-between gap-2">
                                    <dt className="text-slate-400">Anxiety / Depression</dt>
                                    <dd className="text-slate-200">
                                      {rec.inputs.familyAnxietyDepression}
                                    </dd>
                                  </div>
                                </dl>
                              </div>

                              <div>
                                <h4 className="text-xs font-medium text-slate-400">
                                  Doctor Recommendation
                                </h4>
                                <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
                                  {rec.result.doctorRecommendation}
                                </p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
