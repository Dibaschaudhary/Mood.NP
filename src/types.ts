export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'Oversized Tees' | 'Hoodies' | 'Minimal Essentials' | 'New Drops';
  description: string;
  images: string[];
  sizes: string[];
  isNew?: boolean;
  isLimited?: boolean;
}

export interface CartItem extends Product {
  selectedSize: string;
  quantity: number;
}

export interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}
