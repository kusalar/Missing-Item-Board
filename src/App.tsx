import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Moon,
  PackageSearch,
  Plus,
  Radar,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { CampusMapView } from './components/CampusMapView';
import { ItemCard } from './components/ItemCard';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ItemTableRow } from './components/ItemTableRow';
import { MatchRadarModal } from './components/MatchRadarModal';
import { ReportItemModal } from './components/ReportItemModal';
import { ITEM_CATEGORIES, JGEC_LOCATIONS } from './data/jgec';
import { SEED_ITEMS } from './data/seedItems';
import type { ClaimNote, ItemCategory, ItemStatus, LostFoundItem } from './types';
import { launchConfetti } from './utils/confetti';
import { countMatchesForItem, findSmartMatches } from './utils/matcher';

const STORAGE_KEY = 'jgec-lost-found-v1';
const THEME_KEY = 'jgec-theme';

type StatusFilter = 'all' | ItemStatus;
type SortOption = 'newest' | 'oldest' | 'urgent';
type ViewMode = 'grid' | 'list' | 'map';

function loadInitialItems(): LostFoundItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_ITEMS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length >= 0) {
      return parsed as LostFoundItem[];
    }
  } catch {
    // Fallback to seed data if storage is unreadable
  }
  return SEED_ITEMS;
}

function loadInitialDark(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // ignore
  }
  return false;
}

export function App() {
  const [items, setItems] = useState<LostFoundItem[]>(loadInitialItems);
  const [darkMode, setDarkMode] = useState<boolean>(loadInitialDark);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ItemCategory>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportInitialType, setReportInitialType] = useState<'lost' | 'found'>('lost');
  const [matchRadarOpen, setMatchRadarOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Power-user keyboard shortcuts: '/' search, 'n' report, 'Esc' close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        setReportModalOpen(false);
        setMatchRadarOpen(false);
        setSelectedItemId(null);
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setReportInitialType('lost');
        setReportModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const smartMatches = useMemo(() => findSmartMatches(items), [items]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  const counts = useMemo(() => {
    let lost = 0;
    let found = 0;
    let returned = 0;
    for (const item of items) {
      if (item.status === 'returned') returned += 1;
      else if (item.status === 'lost') lost += 1;
      else found += 1;
    }
    return { all: items.length, lost, found, returned };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (locationFilter !== 'all' && item.location !== locationFilter) return false;
      if (q) {
        const haystack = [
          item.title,
          item.description,
          item.location,
          item.category,
          item.reporterName,
          item.reporterDept,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'urgent') {
        const aUrg = a.urgent && a.status !== 'returned' ? 1 : 0;
        const bUrg = b.urgent && b.status !== 'returned' ? 1 : 0;
        if (aUrg !== bUrg) return bUrg - aUrg;
      }
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [items, searchQuery, statusFilter, categoryFilter, locationFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    locationFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setLocationFilter('all');
  };

  const openReport = (type: 'lost' | 'found') => {
    setReportInitialType(type);
    setReportModalOpen(true);
  };

  const handleAddItem = (newItem: LostFoundItem) => {
    setItems((prev) => [newItem, ...prev]);
    setReportModalOpen(false);
    setStatusFilter('all');
    showToast(
      `Posted "${newItem.title}" to the JGEC ${newItem.type === 'lost' ? 'Lost' : 'Found'} board.`
    );
  };

  const handleAddClaim = (itemId: string, claim: ClaimNote) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, claims: [claim, ...item.claims] } : item
      )
    );
    showToast('Your response has been posted on this listing.');
  };

  const handleMarkReturned = (itemId: string, returnedTo: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: 'returned',
              returnedTo,
              returnedAt: new Date().toISOString(),
            }
          : item
      )
    );
    launchConfetti();
    showToast('Woohoo! Item reunited with its owner 🎉');
  };

  const handleReopen = (itemId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: item.type,
              returnedTo: undefined,
              returnedAt: undefined,
            }
          : item
      )
    );
    showToast('Listing reopened on the active board.');
  };

  const handleDelete = (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    setSelectedItemId(null);
    showToast('Listing removed from the board.');
  };

  const handleResetDemo = () => {
    setItems(SEED_ITEMS);
    clearFilters();
    showToast('Sample JGEC campus listings restored.');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7f6] text-slate-900 transition-colors dark:bg-[#090e14] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white shadow-sm ring-1 ring-emerald-900/20">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                  JGEC Lost & Found
                </h1>
                <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 ring-1 ring-inset ring-emerald-700/20 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-600/30 sm:inline-flex">
                  Estd. 1961
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Jalpaiguri Government Engineering College
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Smart Match Radar button */}
            <button
              type="button"
              onClick={() => setMatchRadarOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60 sm:text-sm"
              title="Auto-detect matching Lost and Found items"
            >
              <Radar className="h-4 w-4" />
              <span className="hidden md:inline">Match Radar</span>
              {smartMatches.length > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-700 px-1 text-[11px] font-bold text-white">
                  {smartMatches.length}
                </span>
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Night study mode'}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => openReport('lost')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-900"
              title="Shortcut: N"
            >
              <Plus className="h-4 w-4" />
              <span>Report Item</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero / Compact Stats Strip */}
      <section className="border-b border-emerald-900/10 bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-100 ring-1 ring-inset ring-white/15">
                <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                Jalpaiguri, West Bengal • Live Map + Smart Match Radar
              </div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Misplaced something on campus?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                Browse lost & found reports across Central Library, Main Canteen, academic
                departments, Hostel-1 to 4, P. C. Roy Hall, and Marie Curie Hall.
              </p>
            </div>

            {/* Live Stat Pills */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:shrink-0">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('lost');
                  if (viewMode === 'map') setViewMode('grid');
                }}
                className="rounded-2xl bg-white/10 px-4 py-3 text-left ring-1 ring-inset ring-white/15 backdrop-blur-xs transition hover:bg-white/15"
              >
                <p className="font-display text-2xl font-extrabold text-amber-300">
                  {counts.lost}
                </p>
                <p className="text-xs font-medium text-emerald-100">Active Lost</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter('found');
                  if (viewMode === 'map') setViewMode('grid');
                }}
                className="rounded-2xl bg-white/10 px-4 py-3 text-left ring-1 ring-inset ring-white/15 backdrop-blur-xs transition hover:bg-white/15"
              >
                <p className="font-display text-2xl font-extrabold text-emerald-300">
                  {counts.found}
                </p>
                <p className="text-xs font-medium text-emerald-100">Found Items</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter('returned');
                  if (viewMode === 'map') setViewMode('grid');
                }}
                className="rounded-2xl bg-white/10 px-4 py-3 text-left ring-1 ring-inset ring-white/15 backdrop-blur-xs transition hover:bg-white/15"
              >
                <p className="font-display text-2xl font-extrabold text-white">
                  {counts.returned}
                </p>
                <p className="text-xs font-medium text-emerald-100">Reunited</p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Smart Match Alert Banner */}
        {smartMatches.length > 0 && (
          <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-3.5 dark:border-emerald-800/70 dark:from-emerald-950/50 dark:to-teal-950/40 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <Radar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  Smart Match Radar spotted {smartMatches.length} likely{' '}
                  {smartMatches.length === 1 ? 'pair' : 'pairs'}!
                </p>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  Top match ({smartMatches[0].score}%):{' '}
                  <strong>{smartMatches[0].lostItem.title}</strong> ↔{' '}
                  <strong>{smartMatches[0].foundItem.title}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMatchRadarOpen(true)}
              className="shrink-0 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-900"
            >
              Inspect Matches →
            </button>
          </div>
        )}

        {/* Status Tabs + View Mode */}
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            {(
              [
                { id: 'all', label: 'All Listings', count: counts.all },
                { id: 'lost', label: 'Lost', count: counts.lost },
                { id: 'found', label: 'Found', count: counts.found },
                { id: 'returned', label: 'Returned', count: counts.returned },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Showing <strong className="text-slate-800 dark:text-slate-200">{filteredItems.length}</strong>{' '}
              {filteredItems.length === 1 ? 'item' : 'items'}
            </span>

            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded-md p-1.5 transition ${
                  viewMode === 'grid'
                    ? 'bg-slate-900 text-white dark:bg-emerald-700'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
                aria-label="Grid view"
                title="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`rounded-md p-1.5 transition ${
                  viewMode === 'list'
                    ? 'bg-slate-900 text-white dark:bg-emerald-700'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
                aria-label="Table view"
                title="Table view"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'map'
                    ? 'bg-slate-900 text-white dark:bg-emerald-700'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
                aria-label="Campus Map view"
                title="Interactive JGEC Campus Map"
              >
                <MapIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search calculator, ID card, keys, Hostel-2..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-14 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:bg-slate-800"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-400 dark:border-slate-700 dark:bg-slate-900 sm:inline-block">
                /
              </kbd>
            )}
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | ItemCategory)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
            >
              <option value="all">All Categories</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by campus location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
            >
              <option value="all">All Campus Locations</option>
              {JGEC_LOCATIONS.map((group) => (
                <optgroup key={group.group} label={group.group}>
                  {group.spots.map((spot) => (
                    <option key={spot} value={spot}>
                      {spot}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-2">
            <div className="relative flex-1">
              <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <select
                aria-label="Sort items"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-2 text-sm text-slate-700 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="urgent">Urgent First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Indicator */}
        {hasActiveFilters && (
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">Active filters:</span>
            {statusFilter !== 'all' && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold capitalize text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {statusFilter}
              </span>
            )}
            {categoryFilter !== 'all' && (
              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {categoryFilter}
              </span>
            )}
            {locationFilter !== 'all' && (
              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {locationFilter}
              </span>
            )}
            {searchQuery.trim() && (
              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                “{searchQuery.trim()}”
              </span>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="ml-1 font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900 dark:text-emerald-400"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Board Listings / Campus Map */}
        {viewMode === 'map' ? (
          <CampusMapView
            items={filteredItems}
            onSelectItem={(selected) => setSelectedItemId(selected.id)}
          />
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
              <PackageSearch className="h-7 w-7" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
              No matching listings found
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Try broadening your search or clearing filters. Still can’t find it? Post a lost
              item notice so other JGEC students can help look out for it.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => openReport('lost')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
              >
                <Plus className="h-4 w-4" />
                Report Lost Item
              </button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                matchCount={countMatchesForItem(item.id, smartMatches)}
                onSelect={(selected) => setSelectedItemId(selected.id)}
              />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Item & Reporter</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="hidden px-4 py-3 md:table-cell">Category</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Location</th>
                    <th className="hidden px-4 py-3 lg:table-cell">Date</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <ItemTableRow
                      key={item.id}
                      item={item}
                      onSelect={(selected) => setSelectedItemId(selected.id)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Helpful Tip Banner */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                Power tips for JGEC students
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                Press <kbd className="rounded bg-white/80 px-1 py-0.5 font-mono text-[10px] dark:bg-slate-800">/</kbd>{' '}
                to search, <kbd className="rounded bg-white/80 px-1 py-0.5 font-mono text-[10px] dark:bg-slate-800">N</kbd>{' '}
                to report an item, or open any card to generate a <strong>Printable Noticeboard Poster</strong>{' '}
                with tear-off contact slips!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openReport('found')}
            className="shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs ring-1 ring-inset ring-emerald-700/20 transition hover:bg-emerald-100 dark:bg-slate-900 dark:text-emerald-300 dark:ring-emerald-700/50 dark:hover:bg-slate-800"
          >
            + Report a Found Item
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-center sm:text-left">
            <strong className="font-semibold text-slate-700 dark:text-slate-200">
              JGEC Lost & Found Board
            </strong>{' '}
            • Jalpaiguri Government Engineering College, Jalpaiguri – 735102 • Data is stored
            locally in your browser.
          </p>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset sample listings
          </button>
        </div>
      </footer>

      {/* Modals */}
      {reportModalOpen && (
        <ReportItemModal
          initialType={reportInitialType}
          onClose={() => setReportModalOpen(false)}
          onSubmit={handleAddItem}
        />
      )}

      {matchRadarOpen && (
        <MatchRadarModal
          matches={smartMatches}
          onClose={() => setMatchRadarOpen(false)}
          onSelectItem={(item) => setSelectedItemId(item.id)}
        />
      )}

      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          onClose={() => setSelectedItemId(null)}
          onAddClaim={handleAddClaim}
          onMarkReturned={handleMarkReturned}
          onReopen={handleReopen}
          onDelete={handleDelete}
          onNotify={showToast}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl ring-1 ring-white/10"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
