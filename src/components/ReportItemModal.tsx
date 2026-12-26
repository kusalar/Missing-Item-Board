import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { ITEM_CATEGORIES, JGEC_DEPARTMENTS, JGEC_LOCATIONS } from '../data/jgec';
import type { ItemCategory, LostFoundItem } from '../types';

interface ReportItemModalProps {
  initialType?: 'lost' | 'found';
  onClose: () => void;
  onSubmit: (item: LostFoundItem) => void;
}

export function ReportItemModal({
  initialType = 'lost',
  onClose,
  onSubmit,
}: ReportItemModalProps) {
  const [type, setType] = useState<'lost' | 'found'>(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [location, setLocation] = useState('Central Library');
  const [dateOccurred, setDateOccurred] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterDept, setReporterDept] = useState('CSE 3rd Yr');
  const [contactInfo, setContactInfo] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [rewardNote, setRewardNote] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setError('Image must be smaller than 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !reporterName.trim() || !contactInfo.trim()) {
      setError('Please fill in all required fields marked with *.');
      return;
    }

    const newItem: LostFoundItem = {
      id: `jgec-${Date.now()}`,
      type,
      status: type,
      title: title.trim(),
      description: description.trim(),
      category,
      location,
      dateOccurred,
      createdAt: new Date().toISOString(),
      reporterName: reporterName.trim(),
      reporterDept,
      contactInfo: contactInfo.trim(),
      urgent: type === 'lost' ? urgent : false,
      rewardNote: type === 'lost' && rewardNote.trim() ? rewardNote.trim() : undefined,
      imageDataUrl,
      claims: [],
    };

    onSubmit(newItem);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="report-modal-title" className="font-display text-lg font-bold text-slate-900">
              Post to JGEC Lost & Found
            </h2>
            <p className="text-xs text-slate-500">
              Help fellow Jalpaiguri Govt. Engineering College students recover their belongings.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Type Toggle */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Listing Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('lost')}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  type === 'lost'
                    ? 'border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                I Lost Something
              </button>
              <button
                type="button"
                onClick={() => setType('found')}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  type === 'found'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                I Found Something
              </button>
            </div>
          </div>

          {/* Item Title */}
          <div>
            <label htmlFor="item-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              Item Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="item-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'lost'
                  ? 'e.g., Casio fx-991EX Calculator or Hostel-3 Keys'
                  : 'e.g., Blue HP Laptop Charger found in CSE Lab'
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          {/* Category & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="item-category" className="mb-1.5 block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="item-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                Date {type === 'lost' ? 'Lost' : 'Found'}
              </label>
              <input
                id="item-date"
                type="date"
                value={dateOccurred}
                onChange={(e) => setDateOccurred(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>

          {/* Campus Location */}
          <div>
            <label htmlFor="item-location" className="mb-1.5 block text-sm font-medium text-slate-700">
              JGEC Campus Location
            </label>
            <select
              id="item-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            >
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

          {/* Description */}
          <div>
            <label htmlFor="item-desc" className="mb-1.5 block text-sm font-medium text-slate-700">
              Description & Identifying Details <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="item-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                type === 'lost'
                  ? 'Describe color, brand, stickers, room/hall nearby, or any identifying marks.'
                  : 'Describe where you found it. Tip: hold back one tiny detail so the real owner can verify!'
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          {/* Optional Photo Upload */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Photo <span className="text-xs font-normal text-slate-400">(optional, max 2.5 MB)</span>
            </label>
            {imageDataUrl ? (
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src={imageDataUrl}
                  alt="Preview"
                  className="h-44 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageDataUrl(undefined)}
                  className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs hover:bg-slate-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40">
                <ImagePlus className="mb-1.5 h-6 w-6 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">Click to attach a photo</span>
                <span className="mt-0.5 text-xs text-slate-400">PNG, JPG or WebP — saved locally in browser</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            )}
          </div>

          {/* Reporter Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reporter-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Your Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="reporter-name"
                type="text"
                required
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="e.g., Soham Chatterjee"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div>
              <label htmlFor="reporter-dept" className="mb-1.5 block text-sm font-medium text-slate-700">
                Department / Year
              </label>
              <select
                id="reporter-dept"
                value={reporterDept}
                onChange={(e) => setReporterDept(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              >
                {JGEC_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-info" className="mb-1.5 block text-sm font-medium text-slate-700">
              Contact Info <span className="text-rose-500">*</span>
            </label>
            <input
              id="contact-info"
              type="text"
              required
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="Phone number, @jgec.ac.in email, or Hostel & Room no."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          {/* Lost Extra Options */}
          {type === 'lost' && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 space-y-3">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={urgent}
                  onChange={(e) => setUrgent(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
                <span className="text-sm font-medium text-slate-800">
                  Mark as Urgent (e.g., ID card, exam admit card, keys, wallet)
                </span>
              </label>

              <div>
                <label htmlFor="reward-note" className="mb-1 block text-xs font-medium text-slate-600">
                  Optional note / thank-you reward
                </label>
                <input
                  id="reward-note"
                  type="text"
                  value={rewardNote}
                  onChange={(e) => setRewardNote(e.target.value)}
                  placeholder="e.g., Canteen treat on me!"
                  className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15"
                />
              </div>
            </div>
          )}

          {/* Submit Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                type === 'lost'
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-emerald-700 hover:bg-emerald-800'
              }`}
            >
              Post {type === 'lost' ? 'Lost Item' : 'Found Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
