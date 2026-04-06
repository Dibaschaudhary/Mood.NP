import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, ArrowLeft, Star, Truck, ShieldCheck, Wallet, ChevronRight } from 'lucide-react';
import { PRODUCTS, REVIEWS } from '../constants';
import { useCart } from '../context/CartContext';
import { formatPrice, cn } from '../lib/utils';
import ProductCard from '../components/ProductCard';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeImage, setActiveImage] = useState(0);

  const product = useMemo(() => PRODUCTS.find(p => p.id === id), [id]);
  const relatedProducts = useMemo(() =>
    PRODUCTS.filter(p => p.category === product?.category && p.id !== id).slice(0, 4),
    [product, id]
  );

  if (!product) {
    return (
      <div className="pt-40 pb-20 text-center px-6">
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-6">Product Not Found</h1>
        <Link to="/shop" className="bg-brand-white text-brand-black px-8 py-4 font-bold uppercase tracking-widest text-xs">
          Back to Shop
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      return;
    }
    addToCart(product, selectedSize);
    navigate('/cart');
  };

  return (
    <div className="pt-32 pb-20 max-w-7xl mx-auto px-6">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-white/40 hover:text-brand-white transition-colors mb-12"
      >
        <ArrowLeft size={14} /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-32">
        {/* Image Gallery */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-[4/5] bg-brand-grey overflow-hidden"
          >
            <img
              src={product.images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <div className="grid grid-cols-4 gap-4">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={cn(
                  "aspect-square bg-brand-grey overflow-hidden border-2 transition-all",
                  activeImage === i ? "border-brand-white" : "border-transparent opacity-60 hover:opacity-100"
                )}
              >
                <img src={img} alt={`${product.name} ${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-10">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40">{product.category}</span>
              {product.isLimited && <span className="text-[10px] font-bold uppercase tracking-widest bg-brand-white text-brand-black px-2 py-1">Limited</span>}
            </div>
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-4 leading-none">
              {product.name}
            </h1>
            <p className="text-2xl font-bold text-brand-white/60 mb-8">{formatPrice(product.price)}</p>
            <p className="text-brand-white/70 text-lg leading-relaxed font-light mb-10 max-w-md">
              {product.description}
            </p>
          </div>

          <div className="mb-10">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40 mb-6">Select Size</h4>
            <div className="flex flex-wrap gap-3">
              {product.sizes.map(size => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    "w-14 h-14 flex items-center justify-center text-sm font-bold uppercase border transition-all",
                    selectedSize === size ? "bg-brand-white text-brand-black border-brand-white" : "border-brand-white/10 hover:border-brand-white/40"
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="w-full bg-brand-white text-brand-black py-5 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-3 hover:bg-brand-white/90 transition-all mb-12 group"
          >
            <ShoppingBag size={20} /> Add to Cart
          </button>

          <div className="grid grid-cols-2 gap-8 pt-10 border-t border-brand-white/10">
            <div className="flex items-center gap-4">
              <Truck size={24} className="text-brand-white/40" />
              <div>
                <p className="text-sm font-bold uppercase tracking-tight">Fast Delivery</p>
                <p className="text-xs text-brand-white/40">Across Nepal</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Wallet size={24} className="text-brand-white/40" />
              <div>
                <p className="text-sm font-bold uppercase tracking-tight">Cash on Delivery</p>
                <p className="text-xs text-brand-white/40">Available</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mb-32">
        <div className="flex items-end justify-between mb-12">
          <h2 className="text-3xl font-black uppercase tracking-tighter">Customer Reviews</h2>
          <div className="flex items-center gap-2 text-brand-white/40">
            <Star size={16} fill="currentColor" />
            <Star size={16} fill="currentColor" />
            <Star size={16} fill="currentColor" />
            <Star size={16} fill="currentColor" />
            <Star size={16} fill="currentColor" />
            <span className="text-xs font-bold uppercase tracking-widest ml-2">4.9 / 5.0</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {REVIEWS.map(review => (
            <div key={review.id} className="bg-brand-grey/20 p-8 border border-brand-white/5">
              <div className="flex gap-1 mb-4 text-brand-white/60">
                {[...Array(review.rating)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
              </div>
              <p className="text-brand-white/70 mb-6 italic leading-relaxed">"{review.comment}"</p>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold uppercase tracking-tight">{review.user}</span>
                <span className="text-xs text-brand-white/30">{review.date}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-3xl font-black uppercase tracking-tighter mb-12">You Might Also Like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
