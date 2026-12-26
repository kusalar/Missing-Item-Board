import { ArrowLeftRight, MapPin, Radar, Sparkles, X } from 'lucide-react';
import type { LostFoundItem } from '../types';
import type { ItemMatch } from '../utils/matcher';
import { formatShortDate } from '../utils/format';

interface MatchRadarModalProps {
  matches: ItemMatch[];
  onClose: () => void;
  onSelectItem: (item: LostFoundItem) => void;
}

export function MatchRadarModal({ matches, onClose, onSelectItem }: MatchRadarModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-radar-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-emerald-900 to-teal-900 px-6 py-4 text-white dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Radar className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <h2 id="match-radar-title" className="font-display text-lg font-bold">
                Smart Match Radar
              </h2>
              <p className="text-xs text-emerald-100/90">
                Automatically pairs active Lost & Found reports by category, campus zone, date &
                keywords.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-emerald-100 transition hover:bg-white/15 hover:text-white"
            aria-label="Close Match Radar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-4">
          {matches.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
                No likely matches yet
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                As soon as a Lost item and a Found item share a category, location, or description
                keywords, they’ll automatically appear here!
              </p>
            </div>
          ) : (
            matches.map((match) => (
              <div
                key={`${match.lostItem.id}-${match.foundItem.id}`}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-extrabold text-white">
                      {match.score}% Match
                    </span>
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${match.score}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {match.reasons.map((r) => (
                      <span
                        key={r}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
                  {/* Lost Card */}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectItem(match.lostItem);
                    }}
                    className="flex flex-col rounded-xl border border-amber-200 bg-white p-3.5 text-left transition hover:border-amber-400 hover:shadow-sm dark:border-amber-900/60 dark:bg-slate-900"
                  >
                    <span className="mb-1 inline-flex w-fit rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                      Lost
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {match.lostItem.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3 text-amber-600" />
                      {match.lostItem.location}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatShortDate(match.lostItem.dateOccurred)} • {match.lostItem.reporterDept}
                    </p>
                  </button>

                  <div className="flex items-center justify-center text-slate-400">
                    <ArrowLeftRight className="h-5 w-5 rotate-90 sm:rotate-0" />
                  </div>

                  {/* Found Card */}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectItem(match.foundItem);
                    }}
                    className="flex flex-col rounded-xl border border-emerald-200 bg-white p-3.5 text-left transition hover:border-emerald-400 hover:shadow-sm dark:border-emerald-900/60 dark:bg-slate-900"
                  >
                    <span className="mb-1 inline-flex w-fit rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
                      Found
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {match.foundItem.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3 text-emerald-600" />
                      {match.foundItem.location}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatShortDate(match.foundItem.dateOccurred)} • {match.foundItem.reporterDept}
                    </p>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
