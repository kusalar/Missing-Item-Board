import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Copy,
  Eye,
  Gift,
  MapPin,
  MessageSquarePlus,
  Printer,
  RotateCcw,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { CATEGORY_META, JGEC_DEPARTMENTS } from '../data/jgec';
import type { ClaimNote, LostFoundItem } from '../types';
import { buildNoticeText, formatRelativeTime, formatShortDate } from '../utils/format';
import { openPrintablePoster } from '../utils/poster';
import { CategoryIcon } from './CategoryIcon';

interface ItemDetailModalProps {
  item: LostFoundItem;
  onClose: () => void;
  onAddClaim: (itemId: string, claim: ClaimNote) => void;
  onMarkReturned: (itemId: string, returnedTo: string) => void;
  onReopen: (itemId: string) => void;
  onDelete: (itemId: string) => void;
  onNotify: (message: string) => void;
}

export function ItemDetailModal({
  item,
  onClose,
  onAddClaim,
  onMarkReturned,
  onReopen,
  onDelete,
  onNotify,
}: ItemDetailModalProps) {
  const meta = CATEGORY_META[item.category];
  const isReturned = item.status === 'returned';
  const isLost = item.type === 'lost';

  const [revealContact, setRevealContact] = useState(false);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnedTo, setReturnedTo] = useState('');

  const [claimantName, setClaimantName] = useState('');
  const [claimDept, setClaimDept] = useState('CSE 2nd Yr');
  const [claimContact, setClaimContact] = useState('');
  const [claimMessage, setClaimMessage] = useState('');

  const handleCopyNotice = async () => {
    try {
      await navigator.clipboard.writeText(buildNoticeText(item));
      onNotify('Copied notice text — ready to paste in WhatsApp or hostel groups!');
    } catch {
      onNotify('Could not copy automatically. Please copy from details.');
    }
  };

  const handleClaimSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!claimantName.trim() || !claimContact.trim() || !claimMessage.trim()) return;
    onAddClaim(item.id, {
      id: `cl-${Date.now()}`,
      claimantName: claimantName.trim(),
      department: claimDept,
      contact: claimContact.trim(),
      message: claimMessage.trim(),
      createdAt: new Date().toISOString(),
    });
    setClaimantName('');
    setClaimContact('');
    setClaimMessage('');
    setShowClaimForm(false);
  };

  const handleReturnSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!returnedTo.trim()) return;
    onMarkReturned(item.id, returnedTo.trim());
    setReturnedTo('');
    setShowReturnForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Visual Banner */}
        <div className={`relative h-52 w-full shrink-0 overflow-hidden ${meta.bg}`}>
          {item.imageDataUrl ? (
            <img
              src={item.imageDataUrl}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2.5">
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-3xl bg-white/95 shadow-sm ring-1 ring-black/5 ${meta.color}`}
              >
                <CategoryIcon category={item.category} className="h-10 w-10" />
              </div>
              <span className={`text-xs font-semibold uppercase tracking-wider ${meta.color}`}>
                {item.category}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full bg-slate-900/65 p-2 text-white backdrop-blur-xs transition hover:bg-slate-900"
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-3 left-4 flex flex-wrap items-center gap-2">
            {isReturned ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Returned / Reunited
              </span>
            ) : isLost ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                Lost Item
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                Found Item
              </span>
            )}
            {item.urgent && !isReturned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
                <AlertCircle className="h-3.5 w-3.5" />
                Urgent
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h2 id="detail-modal-title" className="font-display text-xl font-bold text-slate-900">
                {item.title}
              </h2>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openPrintablePoster(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  title="Generate printable A4 poster with tear-off contact slips"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Poster
                </button>
                <button
                  type="button"
                  onClick={handleCopyNotice}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Notice
                </button>
              </div>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Posted {formatRelativeTime(item.createdAt)} • ID: <span className="font-mono">{item.id}</span>
            </p>
          </div>

          {/* Returned Banner */}
          {isReturned && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">Item successfully reunited!</p>
                <p className="text-xs text-emerald-800/90">
                  Handed over to <strong>{item.returnedTo || 'the owner'}</strong>
                  {item.returnedAt ? ` on ${formatShortDate(item.returnedAt)}` : ''}.
                </p>
              </div>
            </div>
          )}

          {/* Description */}
          <p className="text-sm leading-relaxed text-slate-700">{item.description}</p>

          {item.rewardNote && !isReturned && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
              <Gift className="h-4 w-4 text-amber-600" />
              {item.rewardNote}
            </div>
          )}

          {/* Key Metadata Grid */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Campus Location
                </p>
                <p className="text-sm font-medium text-slate-800">{item.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Date {isLost ? 'Lost' : 'Found'}
                </p>
                <p className="text-sm font-medium text-slate-800">
                  {formatShortDate(item.dateOccurred)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Reported By
                </p>
                <p className="text-sm font-medium text-slate-800">
                  {item.reporterName}{' '}
                  <span className="text-xs font-normal text-slate-500">({item.reporterDept})</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Contact Info
                </p>
                {revealContact ? (
                  <p className="break-all text-sm font-semibold text-emerald-800">{item.contactInfo}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealContact(true)}
                    className="text-sm font-semibold text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-900"
                  >
                    Reveal contact details
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {!isReturned && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowClaimForm((v) => !v);
                  setShowReturnForm(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
              >
                <MessageSquarePlus className="h-4 w-4" />
                {isLost ? 'I Found This / Leave a Lead' : 'Claim This Item'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowReturnForm((v) => !v);
                  setShowClaimForm(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Mark as Returned
              </button>
            </div>
          )}

          {/* Claim / Lead Form */}
          {showClaimForm && !isReturned && (
            <form
              onSubmit={handleClaimSubmit}
              className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4"
            >
              <p className="text-sm font-semibold text-emerald-950">
                {isLost ? 'Share where you found it' : 'Submit a claim / verification detail'}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={claimantName}
                  onChange={(e) => setClaimantName(e.target.value)}
                  placeholder="Your name *"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-600"
                />
                <select
                  value={claimDept}
                  onChange={(e) => setClaimDept(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600"
                >
                  {JGEC_DEPARTMENTS.map((d) => (
                    <option key={d} value={d} className="bg-white text-slate-900">
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                value={claimContact}
                onChange={(e) => setClaimContact(e.target.value)}
                placeholder="Your phone / email / hostel room *"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-600"
              />
              <textarea
                rows={2}
                required
                value={claimMessage}
                onChange={(e) => setClaimMessage(e.target.value)}
                placeholder={
                  isLost
                    ? 'Where can the owner collect it from?'
                    : 'Mention an identifying detail (sticker, scratch, contents) to verify ownership...'
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-600"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowClaimForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Post Response
                </button>
              </div>
            </form>
          )}

          {/* Mark Returned Form */}
          {showReturnForm && !isReturned && (
            <form
              onSubmit={handleReturnSubmit}
              className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="text-sm font-semibold text-slate-900">Confirm handover</p>
              <input
                type="text"
                required
                value={returnedTo}
                onChange={(e) => setReturnedTo(e.target.value)}
                placeholder="Returned to (e.g., Sayan Banerjee, CSE 3rd Yr)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-600"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReturnForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Confirm Returned
                </button>
              </div>
            </form>
          )}

          {/* Claims / Responses History */}
          {item.claims.length > 0 && (
            <div className="space-y-2.5 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Responses & Claims ({item.claims.length})
              </h3>
              <div className="space-y-2.5">
                {item.claims.map((claim) => (
                  <div
                    key={claim.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {claim.claimantName}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          • {claim.department}
                        </span>
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(claim.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{claim.message}</p>
                    <p className="mt-1.5 text-xs font-medium text-emerald-700">
                      Contact: {claim.contact}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Utilities */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Listing
            </button>

            {isReturned && (
              <button
                type="button"
                onClick={() => onReopen(item.id)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reopen Listing
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
