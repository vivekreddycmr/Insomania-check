import type { AppTab } from '../types/screening';

interface TopNavHeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  historyCount: number;
}

export function TopNavHeader({
  activeTab,
  onSelectTab,
  historyCount,
}: TopNavHeaderProps) {
  const tabs: { id: AppTab; label: string; count?: number }[] = [
    { id: 'self-check', label: 'Self-Check' },
    { id: 'history', label: 'Screening History', count: historyCount },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('self-check')}
          className="font-display text-left text-base font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 rounded-md px-1 py-0.5 transition-colors hover:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          SomniaGuard
        </button>

        {/* Zone 2: Clean 2-Tab Navigation */}
        <nav aria-label="Primary navigation" className="flex items-center gap-7">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-sm ${
                  isActive ? 'text-teal-300' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="ml-1.5 font-mono-tabular text-xs text-slate-400">
                    ({tab.count})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-teal-400"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
