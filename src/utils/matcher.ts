import type { LostFoundItem } from '../types';

export interface ItemMatch {
  lostItem: LostFoundItem;
  foundItem: LostFoundItem;
  score: number; // 0..100
  reasons: string[];
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'near', 'left', 'found',
  'lost', 'item', 'have', 'has', 'had', 'was', 'were', 'are', 'been', 'please',
  'very', 'some', 'into', 'over', 'after', 'before', 'when', 'where', 'what',
  'your', 'mine', 'my', 'our', 'their', 'about', 'just', 'tiny', 'small', 'big',
  'color', 'black', 'white', 'blue', 'brown', 'grey', 'red', 'green', 'steel',
  'outside', 'inside', 'behind', 'under', 'next', 'area', 'room', 'hall', 'dept',
]);

function tokenize(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return new Set(words);
}

function getLocationZone(loc: string): string {
  if (/hostel|hall/i.test(loc)) return 'hostels';
  if (/library|cse|it |ece|ee|me |ce |science|workshop|lecture/i.test(loc)) return 'academic';
  if (/canteen|auditorium|admin|sbi|post|health|medical/i.test(loc)) return 'central';
  return 'grounds';
}

export function findSmartMatches(items: LostFoundItem[]): ItemMatch[] {
  const activeLost = items.filter((i) => i.status === 'lost');
  const activeFound = items.filter((i) => i.status === 'found');
  const matches: ItemMatch[] = [];

  for (const lostItem of activeLost) {
    const lostTokens = tokenize(`${lostItem.title} ${lostItem.description}`);
    for (const foundItem of activeFound) {
      let score = 0;
      const reasons: string[] = [];

      // 1. Category match (strong signal)
      if (lostItem.category === foundItem.category) {
        score += 38;
        reasons.push(`Same category (${lostItem.category})`);
      }

      // 2. Location match or same campus zone
      if (lostItem.location === foundItem.location) {
        score += 32;
        reasons.push(`Exact spot: ${lostItem.location}`);
      } else if (getLocationZone(lostItem.location) === getLocationZone(foundItem.location)) {
        score += 14;
        reasons.push('Same campus zone');
      }

      // 3. Date proximity (found date on or close to lost date)
      const lostTime = new Date(`${lostItem.dateOccurred}T00:00:00`).getTime();
      const foundTime = new Date(`${foundItem.dateOccurred}T00:00:00`).getTime();
      if (!Number.isNaN(lostTime) && !Number.isNaN(foundTime)) {
        const diffDays = Math.abs(foundTime - lostTime) / (1000 * 60 * 60 * 24);
        if (diffDays <= 1) {
          score += 18;
          reasons.push('Same / next day');
        } else if (diffDays <= 3) {
          score += 12;
          reasons.push(`Within ${Math.round(diffDays)} days`);
        } else if (diffDays <= 7) {
          score += 6;
        }
      }

      // 4. Shared keywords
      const foundTokens = tokenize(`${foundItem.title} ${foundItem.description}`);
      const shared: string[] = [];
      for (const t of lostTokens) {
        if (foundTokens.has(t)) shared.push(t);
      }
      if (shared.length > 0) {
        const kwPoints = Math.min(28, shared.length * 10);
        score += kwPoints;
        reasons.push(`Matching terms: ${shared.slice(0, 3).join(', ')}`);
      }

      const finalScore = Math.min(98, score);
      if (finalScore >= 42) {
        matches.push({ lostItem, foundItem, score: finalScore, reasons });
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}

export function countMatchesForItem(itemId: string, matches: ItemMatch[]): number {
  let count = 0;
  for (const m of matches) {
    if (m.lostItem.id === itemId || m.foundItem.id === itemId) count += 1;
  }
  return count;
}
