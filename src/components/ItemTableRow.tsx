import { AlertCircle, CheckCircle2, MapPin, MessageSquare } from 'lucide-react';
import { CATEGORY_META } from '../data/jgec';
import type { LostFoundItem } from '../types';
import { formatShortDate } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ItemTableRowProps {
  item: LostFoundItem;
  onSelect: (item: LostFoundItem) => void;
}

export function ItemTableRow({ item, onSelect }: ItemTableRowProps) {
  const meta = CATEGORY_META[item.category];
  const isReturned = item.status === 'returned';
  const isLost = item.type === 'lost';

  return (
    <tr
      onClick={() => onSelect(item)}
      className="cursor-pointer border-b border-slate-100 bg-white transition-colors last:border-b-0 hover:bg-emerald-50/40"
    >
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          {item.imageDataUrl ? (
            <img
              src={item.imageDataUrl}
              alt={item.title}
              className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-black/5"
            />
          ) : (
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.color}`}
            >
              <CategoryIcon category={item.category} className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate font-semibold text-slate-900">{item.title}</p>
              {item.urgent && !isReturned && (
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-label="Urgent" />
              )}
            </div>
            <p className="truncate text-xs text-slate-500">
              {item.reporterName} • {item.reporterDept}
            </p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5">
        {isReturned ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Returned
          </span>
        ) : isLost ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
            Lost
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
            Found
          </span>
        )}
      </td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 md:table-cell">
        <span className={`inline-flex rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${meta.badge}`}>
          {item.category}
        </span>
      </td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-sm text-slate-700 sm:table-cell">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-emerald-700" />
          {item.location}
        </span>
      </td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 lg:table-cell">
        {formatShortDate(item.dateOccurred)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs">
        {item.claims.length > 0 && !isReturned ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
            <MessageSquare className="h-3 w-3" />
            {item.claims.length}
          </span>
        ) : (
          <span className="font-medium text-emerald-700 hover:underline">View →</span>
        )}
      </td>
    </tr>
  );
}
