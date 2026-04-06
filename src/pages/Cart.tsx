import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();

  if (cart.length === 0) {
    return (
      <div className="pt-40 pb-20 text-center px-6 max-w-7xl mx-auto">
        <div className="w-24 h-24 bg-brand-grey rounded-full flex items-center justify-center mx-auto mb-8">
          <ShoppingBag size={40} className="text-brand-white/20" />
        </div>
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-6">Your Cart is Empty</h1>
        <p className="text-brand-white/40 mb-10 max-w-md mx-auto">
          Looks like you haven't added anything to your cart yet. Explore our latest drops and find your fit.
        </p>
        <Link to="/shop" className="inline-block bg-brand-white text-brand-black px-10 py-4 font-bold uppercase tracking-widest text-xs">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 max-w-7xl mx-auto px-6">
      <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-16">
        Your <span className="text-brand-white/40">Cart</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-8">
          <AnimatePresence>
            {cart.map((item) => (
              <motion.div
                key={`${item.id}-${item.selectedSize}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="flex gap-6 pb-8 border-b border-brand-white/10 group"
              >
                <div className="w-24 h-32 md:w-32 md:h-40 bg-brand-grey overflow-hidden shrink-0">
                  <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-grow flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold uppercase tracking-tight">{item.name}</h3>
                      <button
                        onClick={() => removeFromCart(item.id, item.selectedSize)}
                        className="text-brand-white/40 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-white/40 mb-4">Size: {item.selectedSize}</p>
                    <p className="text-lg font-bold">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-brand-white/10">
                      <button
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity - 1)}
                        className="p-2 hover:bg-brand-white/10 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity + 1)}
                        className="p-2 hover:bg-brand-white/10 transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-brand-grey/20 p-8 border border-brand-white/5 sticky top-32">
            <h3 className="text-xl font-black uppercase tracking-tighter mb-8">Order Summary</h3>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-brand-white/60">Subtotal ({totalItems} items)</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-brand-white/60">Shipping</span>
                <span className="text-green-500 uppercase font-bold text-xs tracking-widest">Free</span>
              </div>
              <div className="pt-4 border-t border-brand-white/10 flex justify-between items-end">
                <span className="text-lg font-bold uppercase tracking-tight">Total</span>
                <span className="text-2xl font-black">{formatPrice(totalPrice)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="w-full bg-brand-white text-brand-black py-5 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-3 hover:bg-brand-white/90 transition-all group"
            >
              Checkout <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="text-[10px] text-center text-brand-white/30 mt-6 uppercase tracking-widest">
              Taxes and shipping calculated at checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
