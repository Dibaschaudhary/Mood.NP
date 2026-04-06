import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Product } from '../types';
import { formatPrice } from '../lib/utils';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group"
    >
      <Link to={`/product/${product.id}`}>
        <div className="relative aspect-[4/5] overflow-hidden bg-brand-grey mb-4">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          {product.isLimited && (
            <div className="absolute top-4 left-4 bg-brand-white text-brand-black text-[10px] font-bold px-2 py-1 uppercase tracking-widest">
              Limited
            </div>
          )}
          {product.isNew && (
            <div className="absolute top-4 right-4 bg-brand-grey text-brand-white text-[10px] font-bold px-2 py-1 uppercase tracking-widest border border-brand-white/20">
              New
            </div>
          )}
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-medium tracking-wide group-hover:underline underline-offset-4">
            {product.name}
          </h3>
          <p className="text-sm font-bold text-brand-white/60">
            {formatPrice(product.price)}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
