import { Product, Review } from './types';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Midnight Oversized Tee',
    price: 1800,
    category: 'Oversized Tees',
    description: 'A heavy-weight cotton tee designed for the ultimate street look. Minimal branding, maximum attitude.',
    images: ['https://picsum.photos/seed/midnight-tee/800/1000'],
    sizes: ['S', 'M', 'L', 'XL'],
    isNew: true,
    isLimited: true,
  },
  {
    id: '2',
    name: 'Ghost Hoodie',
    price: 3500,
    category: 'Hoodies',
    description: 'Premium fleece hoodie with a relaxed fit. Perfect for those late nights in Kathmandu.',
    images: ['https://picsum.photos/seed/ghost-hoodie/800/1000'],
    sizes: ['M', 'L', 'XL'],
    isNew: true,
  },
  {
    id: '3',
    name: 'Essential Black Joggers',
    price: 2200,
    category: 'Minimal Essentials',
    description: 'Tapered fit joggers with deep pockets. Built for comfort and style.',
    images: ['https://picsum.photos/seed/black-joggers/800/1000'],
    sizes: ['S', 'M', 'L'],
  },
  {
    id: '4',
    name: 'Void Graphic Tee',
    price: 1900,
    category: 'New Drops',
    description: 'Bold graphic print on our signature oversized fit. Expression through silence.',
    images: ['https://picsum.photos/seed/void-tee/800/1000'],
    sizes: ['M', 'L', 'XL'],
    isLimited: true,
  },
  {
    id: '5',
    name: 'Stealth Windbreaker',
    price: 4200,
    category: 'New Drops',
    description: 'Water-resistant, lightweight, and ready for any weather. Minimalist aesthetic.',
    images: ['https://picsum.photos/seed/stealth-wind/800/1000'],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: '6',
    name: 'Shadow Beanie',
    price: 900,
    category: 'Minimal Essentials',
    description: 'Classic ribbed beanie. A staple for every street wardrobe.',
    images: ['https://picsum.photos/seed/shadow-beanie/800/1000'],
    sizes: ['One Size'],
  }
];

export const REVIEWS: Review[] = [
  {
    id: 'r1',
    user: 'Aaryan S.',
    rating: 5,
    comment: 'The fabric quality is insane. Feels very premium and heavy.',
    date: '2024-03-15',
  },
  {
    id: 'r2',
    user: 'Sujata K.',
    rating: 5,
    comment: 'Best oversized fit I have found in Nepal. Definitely buying more.',
    date: '2024-03-10',
  },
  {
    id: 'r3',
    user: 'Prashant T.',
    rating: 4,
    comment: 'Fast delivery to Pokhara. The hoodie is super cozy.',
    date: '2024-03-05',
  }
];
