export type ItemStatus = 'lost' | 'found' | 'returned';

export type ItemCategory =
  | 'Electronics'
  | 'ID & Documents'
  | 'Keys'
  | 'Books & Notes'
  | 'Bottles & Bags'
  | 'Wallets & Cash'
  | 'Lab Gear'
  | 'Accessories';

export interface ClaimNote {
  id: string;
  claimantName: string;
  department: string;
  contact: string;
  message: string;
  createdAt: string;
}

export interface LostFoundItem {
  id: string;
  type: 'lost' | 'found';
  status: ItemStatus;
  title: string;
  description: string;
  category: ItemCategory;
  location: string;
  dateOccurred: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  reporterName: string;
  reporterDept: string;
  contactInfo: string;
  urgent?: boolean;
  rewardNote?: string;
  imageDataUrl?: string;
  claims: ClaimNote[];
  returnedTo?: string;
  returnedAt?: string;
}
