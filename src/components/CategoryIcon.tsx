import {
  BookOpen,
  Briefcase,
  Compass,
  Glasses,
  IdCard,
  KeyRound,
  Smartphone,
  Wallet,
} from 'lucide-react';
import type { ItemCategory } from '../types';

interface CategoryIconProps {
  category: ItemCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'h-5 w-5' }: CategoryIconProps) {
  switch (category) {
    case 'Electronics':
      return <Smartphone className={className} />;
    case 'ID & Documents':
      return <IdCard className={className} />;
    case 'Keys':
      return <KeyRound className={className} />;
    case 'Books & Notes':
      return <BookOpen className={className} />;
    case 'Bottles & Bags':
      return <Briefcase className={className} />;
    case 'Wallets & Cash':
      return <Wallet className={className} />;
    case 'Lab Gear':
      return <Compass className={className} />;
    case 'Accessories':
      return <Glasses className={className} />;
  }
}
