import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';
import { CheckCircle2, CreditCard, Truck, ShieldCheck, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

export default function Checkout() {
  const { cart, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    phone: '',
    paymentMethod: 'cod'
  });

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) setStep(step + 1);
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsProcessing(false);
    setStep(4);
    clearCart();
  };

  if (cart.length === 0 && step !== 4) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="pt-32 pb-20 max-w-7xl mx-auto px-6">
      {step < 4 && (
        <div className="flex items-center gap-4 mb-12">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= i ? 'bg-brand-white text-brand-black' : 'bg-brand-grey text-brand-white/40'}`}>
                {i}
              </div>
              {i < 3 && <div className={`w-12 h-[1px] ${step > i ? 'bg-brand-white' : 'bg-brand-white/10'}`} />}
            </div>
          ))}
        </div>
      )}

      {step === 4 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl mx-auto text-center py-20"
        >
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-10">
            <CheckCircle2 size={48} className="text-brand-black" />
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tighter mb-6">Order Confirmed</h1>
          <p className="text-brand-white/60 mb-10 text-lg leading-relaxed">
            Thank you for your order. We've sent a confirmation email to <span className="text-brand-white font-bold">{formData.email}</span>. Your street-ready gear is on its way.
          </p>
          <div className="bg-brand-grey/20 p-8 border border-brand-white/5 mb-12 text-left">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-white/40 mb-4">Order Details</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Order Number</span><span className="font-bold">#MN-82910</span></div>
              <div className="flex justify-between"><span>Delivery Method</span><span className="font-bold">Standard Shipping</span></div>
              <div className="flex justify-between"><span>Payment Method</span><span className="font-bold uppercase">{formData.paymentMethod}</span></div>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="bg-brand-white text-brand-black px-12 py-5 font-bold uppercase tracking-widest text-sm hover:bg-brand-white/90 transition-all"
          >
            Back to Home
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2">
            <form onSubmit={handleNext}>
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Contact Information</h2>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Email Address</label>
                      <input
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-brand-grey/30 border border-brand-white/10 p-4 focus:outline-none focus:border-brand-white transition-colors"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-brand-white/40">
                      <input type="checkbox" id="newsletter" className="accent-brand-white" />
                      <label htmlFor="newsletter">Email me with news and offers</label>
                    </div>
                  </div>

                  <h2 className="text-3xl font-black uppercase tracking-tighter pt-10">Shipping Address</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">First Name</label>
                      <input
                        required
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className="w-full bg-brand-grey/30 border border-brand-white/10 p-4 focus:outline-none focus:border-brand-white transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Last Name</label>
                      <input
                        required
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className="w-full bg-brand-grey/30 border border-brand-white/10 p-4 focus:outline-none focus:border-brand-white transition-colors"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Address</label>
                      <input
                        required
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full bg-brand-grey/30 border border-brand-white/10 p-4 focus:outline-none focus:border-brand-white transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">City</label>
                      <input
                        required
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full bg-brand-grey/30 border border-brand-white/10 p-4 focus:outline-none focus:border-brand-white transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Phone Number</label>
                      <input
                        required
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-brand-grey/30 border border-brand-white/10 p-4 focus:outline-none focus:border-brand-white transition-colors"
                      />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-brand-white text-brand-black py-5 font-bold uppercase tracking-widest text-sm">
                    Continue to Shipping
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Shipping Method</h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-6 bg-brand-grey/30 border border-brand-white/40">
                      <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full bg-brand-white" />
                        <div>
                          <p className="font-bold">Standard Shipping</p>
                          <p className="text-sm text-brand-white/40">2-4 Business Days</p>
                        </div>
                      </div>
                      <span className="font-bold uppercase text-xs tracking-widest text-green-500">Free</span>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button type="button" onClick={() => setStep(1)} className="flex-1 border border-brand-white/20 py-5 font-bold uppercase tracking-widest text-sm">Back</button>
                    <button type="submit" className="flex-[2] bg-brand-white text-brand-black py-5 font-bold uppercase tracking-widest text-sm">Continue to Payment</button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Payment Method</h2>
                  <div className="space-y-4">
                    {[
                      { id: 'cod', name: 'Cash on Delivery', desc: 'Pay when your gear arrives.' },
                      { id: 'esewa', name: 'eSewa', desc: 'Pay securely with eSewa wallet.' },
                      { id: 'khalti', name: 'Khalti', desc: 'Pay securely with Khalti wallet.' }
                    ].map((method) => (
                      <div
                        key={method.id}
                        onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                        className={`flex items-center justify-between p-6 bg-brand-grey/30 border cursor-pointer transition-all ${formData.paymentMethod === method.id ? 'border-brand-white' : 'border-brand-white/10 hover:border-brand-white/40'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-4 h-4 rounded-full border-2 border-brand-white flex items-center justify-center`}>
                            {formData.paymentMethod === method.id && <div className="w-2 h-2 bg-brand-white rounded-full" />}
                          </div>
                          <div>
                            <p className="font-bold uppercase tracking-tight">{method.name}</p>
                            <p className="text-sm text-brand-white/40">{method.desc}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4">
                    <button type="button" onClick={() => setStep(2)} className="flex-1 border border-brand-white/20 py-5 font-bold uppercase tracking-widest text-sm">Back</button>
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      className="flex-[2] bg-brand-white text-brand-black py-5 font-bold uppercase tracking-widest text-sm disabled:opacity-50"
                    >
                      {isProcessing ? 'Processing...' : `Pay ${formatPrice(totalPrice)}`}
                    </button>
                  </div>
                </motion.div>
              )}
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-brand-grey/20 p-8 border border-brand-white/5 sticky top-32">
              <h3 className="text-xl font-black uppercase tracking-tighter mb-8">Order Summary</h3>
              <div className="space-y-6 mb-8 max-h-60 overflow-y-auto pr-2 no-scrollbar">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex gap-4">
                    <div className="w-16 h-20 bg-brand-grey shrink-0">
                      <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-grow">
                      <p className="text-xs font-bold uppercase tracking-tight line-clamp-1">{item.name}</p>
                      <p className="text-[10px] text-brand-white/40 uppercase tracking-widest">Size: {item.selectedSize} × {item.quantity}</p>
                      <p className="text-sm font-bold mt-1">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-4 pt-6 border-t border-brand-white/10">
                <div className="flex justify-between text-sm">
                  <span className="text-brand-white/60">Subtotal</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-white/60">Shipping</span>
                  <span className="text-green-500 font-bold">Free</span>
                </div>
                <div className="pt-4 border-t border-brand-white/10 flex justify-between items-end">
                  <span className="text-lg font-bold uppercase tracking-tight">Total</span>
                  <span className="text-2xl font-black">{formatPrice(totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
