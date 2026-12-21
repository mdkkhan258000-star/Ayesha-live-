import { Crown, Flower2, Gem, Heart, Mic2, Star } from 'lucide-react';
import { GiftItem } from '../types';

interface GiftIconProps {
  iconKey: GiftItem['iconKey'];
  className?: string;
}

export function GiftIcon({ iconKey, className = 'h-5 w-5' }: GiftIconProps) {
  switch (iconKey) {
    case 'rose':
      return <Flower2 className={className} strokeWidth={1.9} />;
    case 'heart':
      return <Heart className={className} strokeWidth={1.9} />;
    case 'mic':
      return <Mic2 className={className} strokeWidth={1.9} />;
    case 'star':
      return <Star className={className} strokeWidth={1.9} />;
    case 'crown':
      return <Crown className={className} strokeWidth={1.9} />;
    case 'gem':
      return <Gem className={className} strokeWidth={1.9} />;
  }
}
