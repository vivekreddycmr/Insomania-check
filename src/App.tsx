import { useRef, useState } from 'react';
import { ScreeningForm } from './components/ScreeningForm';
import { ScreeningLogView } from './components/ScreeningLogView';
import { TopNavHeader } from './components/TopNavHeader';
import { TriageReportPanel } from './components/TriageReportPanel';
import type {
  AppTab,
  ScreeningFormState,
  ScreeningRecord,
  ValidationErrors,
} from './types/screening';
import {
  clearScreeningHistoryStorage,
  loadScreeningHistory,
  saveScreeningHistory,
} from './utils/storage';
import {
  createEmptyScreeningForm,
  evaluateInsomniaRisk,
  validateScreeningForm,
} from './utils/triageEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('self-check');
  const [records, setRecords] = useState<ScreeningRecord[]>(() => loadScreeningHistory());
  const [form, setForm] = useState<ScreeningFormState>(() => createEmptyScreeningForm());
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [latestRecord, setLatestRecord] = useState<ScreeningRecord | null>(null);

  const resultsRef = useRef<HTMLDivElement | null>(null);

  const handleFieldChange = <K extends keyof ScreeningFormState>(
    field: K,
    value: ScreeningFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field] && !(field === 'systolicBP' || field === 'diastolicBP')) return prev;
      const next = { ...prev };
      delete next[field];
      if (field === 'systolicBP' || field === 'diastolicBP') {
        delete next.bloodPressure;
      }
      return next;
    });
  };

  const handleReset = () => {
    setForm(createEmptyScreeningForm());
    setErrors({});
    setLatestRecord(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { errors: validationErrors, parsed } = validateScreeningForm(form);

    if (!parsed) {
      setErrors(validationErrors);
      return;
    }

    const result = evaluateInsomniaRisk(parsed);
    const newRecord: ScreeningRecord = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `sg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      inputs: parsed,
      result,
    };

    const updatedRecords = [newRecord, ...records];
    setRecords(updatedRecords);
    saveScreeningHistory(updatedRecords);
    setErrors({});
    setLatestRecord(newRecord);

    requestAnimationFrame(() => {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    });
  };

  const handleDeleteRecord = (id: string) => {
    const updated = records.filter((rec) => rec.id !== id);
    setRecords(updated);
    saveScreeningHistory(updated);
    if (latestRecord?.id === id) {
      setLatestRecord(null);
    }
  };

  const handleClearAll = () => {
    setRecords([]);
    clearScreeningHistoryStorage();
    setLatestRecord(null);
  };

  return (
    <div className="min-h-screen bg-[#090f1d] text-slate-100 flex flex-col">
      <TopNavHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        historyCount={records.length}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-8 lg:px-8">
        {activeTab === 'history' ? (
          <ScreeningLogView
            records={records}
            onDeleteRecord={handleDeleteRecord}
            onClearAll={handleClearAll}
            onGoToSelfCheck={() => setActiveTab('self-check')}
          />
        ) : (
          <div className="flex flex-col gap-8">
            <ScreeningForm
              form={form}
              errors={errors}
              onChange={handleFieldChange}
              onSubmit={handleSubmit}
              onReset={handleReset}
            />

            <div ref={resultsRef} className="scroll-mt-20">
              <TriageReportPanel
                latestRecord={latestRecord}
                onViewHistory={() => setActiveTab('history')}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950/60">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs text-slate-500 lg:px-8">
          <span>SomniaGuard · Insomnia Risk Self-Check &amp; History</span>
          <span>Screening tool only · Not a medical diagnosis</span>
        </div>
      </footer>
    </div>
  );
}
