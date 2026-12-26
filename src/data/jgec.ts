import type { ItemCategory } from '../types';

export const JGEC_LOCATIONS: { group: string; spots: string[] }[] = [
  {
    group: 'Academic & Labs',
    spots: [
      'Central Library',
      'CSE Department',
      'IT Department',
      'ECE Department',
      'Electrical Engineering (EE) Dept.',
      'Mechanical Engineering (ME) Dept.',
      'Civil Engineering (CE) Dept.',
      'Science & Humanities Block',
      'Central Workshop',
      'Lecture Hall Complex',
    ],
  },
  {
    group: 'Hostels & Halls',
    spots: [
      'Hostel-1 (Boys)',
      'Hostel-2 (Boys)',
      'Hostel-3 (Boys)',
      'Hostel-4 (Boys)',
      'P. C. Roy Hall',
      'Marie Curie Hall (Girls)',
    ],
  },
  {
    group: 'Campus Landmarks & Utilities',
    spots: [
      'Administrative Building',
      'College Auditorium',
      'Main Canteen',
      'SBI Campus Branch',
      'Campus Post Office',
      'Medical Unit / Health Centre',
      'Sports Ground (Cricket / Football)',
      'Basketball / Volleyball Court',
      'Main Gate / Campus Road',
    ],
  },
];

export const ALL_JGEC_LOCATIONS: string[] = JGEC_LOCATIONS.flatMap((g) => g.spots);

export const JGEC_DEPARTMENTS: string[] = [
  'CSE 1st Yr', 'CSE 2nd Yr', 'CSE 3rd Yr', 'CSE 4th Yr',
  'IT 1st Yr', 'IT 2nd Yr', 'IT 3rd Yr', 'IT 4th Yr',
  'ECE 1st Yr', 'ECE 2nd Yr', 'ECE 3rd Yr', 'ECE 4th Yr',
  'EE 1st Yr', 'EE 2nd Yr', 'EE 3rd Yr', 'EE 4th Yr',
  'ME 1st Yr', 'ME 2nd Yr', 'ME 3rd Yr', 'ME 4th Yr',
  'CE 1st Yr', 'CE 2nd Yr', 'CE 3rd Yr', 'CE 4th Yr',
  'M.Tech / Ph.D.',
  'Faculty / Staff',
];

export const ITEM_CATEGORIES: ItemCategory[] = [
  'Electronics',
  'ID & Documents',
  'Keys',
  'Books & Notes',
  'Bottles & Bags',
  'Wallets & Cash',
  'Lab Gear',
  'Accessories',
];

export const CATEGORY_META: Record<
  ItemCategory,
  { color: string; bg: string; border: string; badge: string }
> = {
  Electronics: {
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
    badge: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  },
  'ID & Documents': {
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  Keys: {
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  },
  'Books & Notes': {
    color: 'text-purple-700',
    bg: 'bg-purple-50',
    border: 'border-purple-100',
    badge: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  },
  'Bottles & Bags': {
    color: 'text-cyan-700',
    bg: 'bg-cyan-50',
    border: 'border-cyan-100',
    badge: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20',
  },
  'Wallets & Cash': {
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-100',
    badge: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  },
  'Lab Gear': {
    color: 'text-teal-700',
    bg: 'bg-teal-50',
    border: 'border-teal-100',
    badge: 'bg-teal-50 text-teal-700 ring-teal-600/20',
  },
  Accessories: {
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
    border: 'border-indigo-100',
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  },
};
