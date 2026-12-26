import { AlertCircle, Calendar, CheckCircle2, MapPin, MessageSquare, Radar } from 'lucide-react';
import { CATEGORY_META } from '../data/jgec';
import type { LostFoundItem } from '../types';
import { formatRelativeTime, formatShortDate } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ItemCardProps {
  item: LostFoundItem;
  matchCount?: number;
  onSelect: (item: LostFoundItem) => void;
}

export function ItemCard({ item, matchCount = 0, onSelect }: ItemCardProps) {
  const meta = CATEGORY_META[item.category];
  const isReturned = item.status === 'returned';
  const isLost = item.type === 'lost';

  return (
    <article
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:bg-slate-900 dark:hover:shadow-black/30 ${
        isReturned
          ? 'border-slate-200/80 opacity-85 dark:border-slate-800/80'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Visual Preview Banner */}
      <div className={`relative h-40 w-full overflow-hidden border-b border-slate-100 ${meta.bg}`}>
        {item.imageDataUrl ? (
          <img
            src={item.imageDataUrl}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 shadow-sm ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105 ${meta.color}`}
            >
              <CategoryIcon category={item.category} className="h-7 w-7" />
            </div>
            <span className={`text-xs font-medium tracking-wide opacity-80 ${meta.color}`}>
              {item.category}
            </span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {isReturned ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Returned
            </span>
          ) : isLost ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-100" />
              Lost
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
              Found
            </span>
          )}

          {item.urgent && !isReturned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white shadow-sm">
              <AlertCircle className="h-3 w-3" />
              Urgent
            </span>
          )}
        </div>

        {/* Relative Time Pill */}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-sm">
          {formatRelativeTime(item.createdAt)}
        </span>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-display text-base font-bold text-slate-900 group-hover:text-emerald-800 dark:text-slate-100 dark:group-hover:text-emerald-400">
            {item.title}
          </h3>
        </div>

        <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {item.description}
        </p>

        {matchCount > 0 && !isReturned && (
          <div className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30">
            <Radar className="h-3 w-3" />
            {matchCount} possible {matchCount === 1 ? 'match' : 'matches'}
          </div>
        )}

        <div className="mt-auto space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <span className="truncate">{item.location}</span>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{formatShortDate(item.dateOccurred)}</span>
            </div>

            {item.claims.length > 0 && !isReturned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
                <MessageSquare className="h-3 w-3" />
                {item.claims.length} {item.claims.length === 1 ? 'claim' : 'claims'}
              </span>
            )}

            {item.claims.length === 0 && (
              <span className="truncate text-right text-slate-500">
                {item.reporterDept}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
