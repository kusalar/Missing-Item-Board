import type { LostFoundItem } from '../types';

export function formatShortDate(isoOrDate: string): string {
  const date = new Date(isoOrDate.length === 10 ? `${isoOrDate}T00:00:00` : isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatShortDate(iso);
}

export function buildNoticeText(item: LostFoundItem): string {
  const label =
    item.status === 'returned'
      ? 'REUNITED'
      : item.type === 'lost'
        ? 'LOST ITEM'
        : 'FOUND ITEM';
  const lines = [
    `[JGEC Lost & Found — ${label}]`,
    `Item: ${item.title}`,
    `Category: ${item.category}`,
    `Location: ${item.location}`,
    `Date: ${formatShortDate(item.dateOccurred)}`,
    `Details: ${item.description}`,
    `Reported by: ${item.reporterName} (${item.reporterDept})`,
    `Contact: ${item.contactInfo}`,
  ];
  if (item.rewardNote) {
    lines.push(`Note: ${item.rewardNote}`);
  }
  return lines.join('\n');
}
