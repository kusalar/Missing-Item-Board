import { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, Navigation } from 'lucide-react';
import type { LostFoundItem } from '../types';
import { formatShortDate } from '../utils/format';

interface CampusMapViewProps {
  items: LostFoundItem[];
  onSelectItem: (item: LostFoundItem) => void;
}

interface LandmarkPin {
  name: string;
  short: string;
  x: number;
  y: number;
  zone: 'academic' | 'hostel' | 'central' | 'ground';
}

const LANDMARK_PINS: LandmarkPin[] = [
  // Academic Zone (top-left / center-left)
  { name: 'Central Library', short: 'Library', x: 245, y: 145, zone: 'academic' },
  { name: 'CSE Department', short: 'CSE', x: 140, y: 120, zone: 'academic' },
  { name: 'IT Department', short: 'IT', x: 140, y: 185, zone: 'academic' },
  { name: 'ECE Department', short: 'ECE', x: 215, y: 215, zone: 'academic' },
  { name: 'Electrical Engineering (EE) Dept.', short: 'EE', x: 310, y: 205, zone: 'academic' },
  { name: 'Mechanical Engineering (ME) Dept.', short: 'ME', x: 395, y: 155, zone: 'academic' },
  { name: 'Central Workshop', short: 'Workshop', x: 475, y: 120, zone: 'academic' },
  { name: 'Civil Engineering (CE) Dept.', short: 'CE', x: 345, y: 115, zone: 'academic' },
  { name: 'Science & Humanities Block', short: 'S&H', x: 220, y: 90, zone: 'academic' },
  { name: 'Lecture Hall Complex', short: 'LHC', x: 430, y: 225, zone: 'academic' },

  // Central Utilities
  { name: 'Administrative Building', short: 'Admin', x: 320, y: 310, zone: 'central' },
  { name: 'College Auditorium', short: 'Auditorium', x: 210, y: 315, zone: 'central' },
  { name: 'Main Canteen', short: 'Canteen', x: 415, y: 325, zone: 'central' },
  { name: 'SBI Campus Branch', short: 'SBI', x: 145, y: 380, zone: 'central' },
  { name: 'Campus Post Office', short: 'Post Off.', x: 495, y: 290, zone: 'central' },
  { name: 'Medical Unit / Health Centre', short: 'Health Ctr', x: 270, y: 395, zone: 'central' },
  { name: 'Main Gate / Campus Road', short: 'Main Gate', x: 115, y: 455, zone: 'central' },

  // Hostels Zone (right side)
  { name: 'Hostel-1 (Boys)', short: 'H-1', x: 645, y: 115, zone: 'hostel' },
  { name: 'Hostel-2 (Boys)', short: 'H-2', x: 745, y: 135, zone: 'hostel' },
  { name: 'Hostel-3 (Boys)', short: 'H-3', x: 660, y: 205, zone: 'hostel' },
  { name: 'Hostel-4 (Boys)', short: 'H-4', x: 760, y: 230, zone: 'hostel' },
  { name: 'P. C. Roy Hall', short: 'PC Roy', x: 695, y: 310, zone: 'hostel' },
  { name: 'Marie Curie Hall (Girls)', short: 'Marie Curie', x: 655, y: 405, zone: 'hostel' },

  // Sports Grounds (bottom center)
  { name: 'Sports Ground (Cricket / Football)', short: 'Sports Ground', x: 430, y: 435, zone: 'ground' },
  { name: 'Basketball / Volleyball Court', short: 'Courts', x: 545, y: 425, zone: 'ground' },
];

export function CampusMapView({ items, onSelectItem }: CampusMapViewProps) {
  const [selectedPin, setSelectedPin] = useState<string | null>(null);

  const countsByLocation = useMemo(() => {
    const map = new Map<string, { lost: number; found: number; returned: number; items: LostFoundItem[] }>();
    for (const item of items) {
      const entry = map.get(item.location) ?? { lost: 0, found: 0, returned: 0, items: [] };
      if (item.status === 'returned') entry.returned += 1;
      else if (item.status === 'lost') entry.lost += 1;
      else entry.found += 1;
      entry.items.push(item);
      map.set(item.location, entry);
    }
    return map;
  }, [items]);

  const activeItems = useMemo(() => {
    if (!selectedPin) {
      return [...items].filter((i) => i.status !== 'returned').slice(0, 6);
    }
    return countsByLocation.get(selectedPin)?.items ?? [];
  }, [selectedPin, items, countsByLocation]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Interactive SVG Campus Map */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Navigation className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              JGEC Campus Hotspot Map
            </h3>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Lost
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Found
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" /> Quiet
            </span>
          </div>
        </div>

        <div className="relative bg-emerald-50/40 p-2 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 860 520"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive JGEC Campus Lost and Found Map"
          >
            {/* Subtle campus background & grid */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="currentColor"
                  className="text-emerald-900/5 dark:text-emerald-400/5"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="860" height="520" rx="16" fill="url(#grid)" />

            {/* Zone polygons */}
            <rect
              x="70"
              y="48"
              width="455"
              height="210"
              rx="22"
              className="fill-sky-100/60 stroke-sky-300/70 dark:fill-sky-950/35 dark:stroke-sky-800/60"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x="88"
              y="72"
              className="fill-sky-800/70 text-[11px] font-bold uppercase tracking-widest dark:fill-sky-300/70"
            >
              Academic & Lab Block
            </text>

            <rect
              x="590"
              y="62"
              width="225"
              height="395"
              rx="22"
              className="fill-violet-100/55 stroke-violet-300/70 dark:fill-violet-950/30 dark:stroke-violet-800/60"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x="608"
              y="84"
              className="fill-violet-800/70 text-[11px] font-bold uppercase tracking-widest dark:fill-violet-300/70"
            >
              Hostels & Halls
            </text>

            <rect
              x="345"
              y="378"
              width="235"
              height="108"
              rx="20"
              className="fill-emerald-200/55 stroke-emerald-400/70 dark:fill-emerald-950/45 dark:stroke-emerald-800/70"
              strokeWidth="1.5"
            />
            <text
              x="365"
              y="398"
              className="fill-emerald-900/70 text-[10px] font-bold uppercase tracking-widest dark:fill-emerald-300/70"
            >
              Playground & Courts
            </text>

            {/* Campus Roads */}
            <path
              d="M 115 480 L 115 270 L 560 270 L 560 440"
              fill="none"
              className="stroke-slate-300/90 dark:stroke-slate-700"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 115 480 L 115 270 L 560 270 L 560 440"
              fill="none"
              className="stroke-white/80 dark:stroke-slate-800"
              strokeWidth="2"
              strokeDasharray="8 8"
            />
            <path
              d="M 560 270 L 620 270"
              fill="none"
              className="stroke-slate-300/90 dark:stroke-slate-700"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {/* Landmark Pins */}
            {LANDMARK_PINS.map((pin) => {
              const stats = countsByLocation.get(pin.name);
              const lost = stats?.lost ?? 0;
              const found = stats?.found ?? 0;
              const activeCount = lost + found;
              const isSelected = selectedPin === pin.name;

              const pinColor =
                lost > 0
                  ? 'fill-amber-500 stroke-white dark:stroke-slate-900'
                  : found > 0
                    ? 'fill-emerald-600 stroke-white dark:stroke-slate-900'
                    : 'fill-slate-400/70 stroke-white dark:fill-slate-600 dark:stroke-slate-900';

              const radius = activeCount > 0 ? 15 : 8;

              return (
                <g
                  key={pin.name}
                  className="cursor-pointer transition-transform"
                  onClick={() => setSelectedPin(isSelected ? null : pin.name)}
                >
                  {/* Pulse ring for active lost items */}
                  {lost > 0 && (
                    <circle
                      cx={pin.x}
                      cy={pin.y}
                      r={20}
                      className="fill-amber-500/20 animate-ping"
                      style={{ transformOrigin: `${pin.x}px ${pin.y}px`, animationDuration: '2.4s' }}
                    />
                  )}

                  {/* Selection ring */}
                  {isSelected && (
                    <circle
                      cx={pin.x}
                      cy={pin.y}
                      r={radius + 6}
                      className="fill-none stroke-slate-900 dark:stroke-white"
                      strokeWidth="2.5"
                    />
                  )}

                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={radius}
                    className={pinColor}
                    strokeWidth="2.5"
                  />

                  {activeCount > 0 && (
                    <text
                      x={pin.x}
                      y={pin.y + 4}
                      textAnchor="middle"
                      className="fill-white text-[11px] font-extrabold pointer-events-none"
                    >
                      {activeCount}
                    </text>
                  )}

                  <text
                    x={pin.x}
                    y={pin.y + radius + 13}
                    textAnchor="middle"
                    className={`text-[10px] font-semibold pointer-events-none ${
                      isSelected
                        ? 'fill-slate-950 dark:fill-white font-bold'
                        : 'fill-slate-700 dark:fill-slate-300'
                    }`}
                  >
                    {pin.short}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Stylized schematic of Jalpaiguri Govt. Engineering College. Click any pin to inspect
          listings reported near that landmark.
        </p>
      </div>

      {/* Side Panel */}
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {selectedPin ? 'Selected Landmark' : 'Active Campus Hotspots'}
            </p>
            <h3 className="truncate font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              {selectedPin ?? 'Recent Unresolved Items'}
            </h3>
          </div>
          {selectedPin && (
            <button
              type="button"
              onClick={() => setSelectedPin(null)}
              className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Show all
            </button>
          )}
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5" style={{ maxHeight: 420 }}>
          {activeItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="mb-2 h-8 w-8 text-emerald-500" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                All clear at this spot!
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                No active lost or found listings here right now.
              </p>
            </div>
          ) : (
            activeItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item)}
                className="w-full rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-emerald-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      item.status === 'returned'
                        ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        : item.type === 'lost'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatShortDate(item.dateOccurred)}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3 w-3 shrink-0 text-emerald-600" />
                  <span className="truncate">{item.location}</span>
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
