import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Star, Truck, ShieldCheck, Wallet, MapPin, Instagram } from 'lucide-react';
import { PRODUCTS, REVIEWS } from '../constants';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const featuredProducts = PRODUCTS.filter(p => p.isNew).slice(0, 4);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://picsum.photos/seed/streetwear-hero/1920/1080?blur=4"
            alt="Hero Background"
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-black/20 via-brand-black/60 to-brand-black" />
        </div>

        <div className="relative z-10 text-center px-6 max-w-4xl">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-6xl md:text-9xl font-black tracking-tighter mb-6 uppercase"
          >
            Wear Your <span className="text-brand-white/40 italic">Mood.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-brand-white/70 mb-10 max-w-2xl mx-auto leading-relaxed font-light"
          >
            Not just clothing. This is attitude, identity, and expression built for the streets of Nepal.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/shop"
              className="w-full sm:w-auto bg-brand-white text-brand-black px-10 py-4 font-bold uppercase tracking-widest hover:bg-brand-white/90 transition-all flex items-center justify-center gap-2 group"
            >
              Shop Now <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/shop?category=New Drops"
              className="w-full sm:w-auto border border-brand-white/20 text-brand-white px-10 py-4 font-bold uppercase tracking-widest hover:bg-brand-white/10 transition-all"
            >
              Explore Drop
            </Link>
          </motion.div>
        </div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-brand-white/40"
        >
          <div className="w-[1px] h-12 bg-gradient-to-b from-brand-white/40 to-transparent mx-auto" />
        </motion.div>
      </section>

      {/* Limited Drop Banner */}
      <div className="bg-brand-white text-brand-black py-4 overflow-hidden whitespace-nowrap">
        <motion.div
          animate={{ x: [0, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="flex gap-20 items-center text-sm font-black uppercase tracking-[0.2em]"
        >
          {[...Array(10)].map((_, i) => (
            <span key={i}>Limited Pieces. No Restocks. If you see it, grab it before it disappears.</span>
          ))}
        </motion.div>
      </div>

      {/* Featured Collection Section */}
      <section className="py-32 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6">
              This Week’s <span className="text-brand-white/40">Drop</span>
            </h2>
            <p className="text-brand-white/60 text-lg leading-relaxed">
              Handpicked designs made for those who don’t follow trends — they create them. Minimal. Bold. Unapologetic.
            </p>
          </div>
          <Link to="/shop" className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:opacity-70 transition-opacity">
            View All <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="py-32 bg-brand-grey/30 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative aspect-square"
          >
            <img
              src="https://picsum.photos/seed/brand-story/1000/1000"
              alt="Brand Story"
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-10 -right-10 w-64 h-64 border border-brand-white/10 -z-10 hidden md:block" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-10 leading-none">
              More Than <br /> Just <span className="text-brand-white/40">Clothes</span>
            </h2>
            <div className="space-y-6 text-brand-white/70 text-lg leading-relaxed font-light">
              <p>
                This brand wasn’t created to sell T-shirts. It was built for people who feel something deeper. Late nights. Silent thoughts. Loud energy.
              </p>
              <p>
                Every piece carries a mood — something you don’t always say, but still want to show. We’re not here to fit in. We’re here to stand out — quietly, confidently.
              </p>
            </div>
            <Link
              to="/about"
              className="inline-block mt-12 border-b-2 border-brand-white pb-1 font-bold uppercase tracking-widest hover:opacity-70 transition-opacity"
            >
              Our Philosophy
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Category Section */}
      <section className="py-32 max-w-7xl mx-auto px-6">
        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-16 text-center">
          Find Your <span className="text-brand-white/40">Fit</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {['Oversized Tees', 'Hoodies', 'Minimal Essentials', 'New Drops'].map((cat, i) => (
            <Link
              key={cat}
              to={`/shop?category=${cat}`}
              className="group relative aspect-[3/4] overflow-hidden bg-brand-grey"
            >
              <img
                src={`https://picsum.photos/seed/cat-${i}/800/1200`}
                alt={cat}
                className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-8 left-8">
                <h3 className="text-2xl font-bold uppercase tracking-tighter">{cat}</h3>
                <p className="text-xs font-bold uppercase tracking-widest text-brand-white/60 mt-2 flex items-center gap-2">
                  Shop Category <ChevronRight size={14} />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-32 bg-brand-black border-y border-brand-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-20 text-center">
            Built <span className="text-brand-white/40">Different</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { icon: ShieldCheck, title: "Premium Fabric", desc: "Feels heavy, soft, and made to last." },
              { icon: Star, title: "Street-Ready Designs", desc: "Inspired by real culture, not copied trends." },
              { icon: MapPin, title: "Made for Nepal", desc: "Designed for your vibe, your streets, your people." },
              { icon: Wallet, title: "Cash on Delivery", desc: "No risk. Pay when it arrives." }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="w-16 h-16 bg-brand-grey rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-brand-white group-hover:text-brand-black transition-colors">
                  <item.icon size={28} />
                </div>
                <h3 className="text-xl font-bold mb-3 uppercase tracking-tight">{item.title}</h3>
                <p className="text-brand-white/60 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-32 max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6">
            Worn by the <span className="text-brand-white/40">Real Ones</span>
          </h2>
          <p className="text-brand-white/60 text-lg max-w-2xl mx-auto">
            Not influencers. Not models. Real people. Real style. Real energy.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="aspect-square overflow-hidden bg-brand-grey grayscale hover:grayscale-0 transition-all duration-500">
              <img
                src={`https://picsum.photos/seed/social-${i}/600/600`}
                alt="Social Proof"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Delivery Info Section */}
      <section className="py-32 bg-brand-grey/20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex items-center gap-8">
            <div className="w-20 h-20 bg-brand-white text-brand-black rounded-full flex items-center justify-center shrink-0">
              <Truck size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Fast Delivery Across Nepal</h2>
              <p className="text-brand-white/60">From Kathmandu to your doorstep — wherever you are.</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-brand-black/40 px-8 py-6 rounded-2xl border border-brand-white/10">
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-white/40 mb-1">Payment Method</p>
              <p className="text-lg font-bold">Cash on Delivery Available</p>
            </div>
            <div className="w-[1px] h-10 bg-brand-white/10 mx-4" />
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-brand-white/10 rounded flex items-center justify-center text-[10px] font-bold">eSewa</div>
              <div className="w-10 h-10 bg-brand-white/10 rounded flex items-center justify-center text-[10px] font-bold">Khalti</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-40 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://picsum.photos/seed/final-cta/1920/1080?blur=10"
            alt="CTA Background"
            className="w-full h-full object-cover opacity-20"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter mb-8 leading-none">
            Don’t Just Wear It. <br /> <span className="text-brand-white/40">Own It.</span>
          </h2>
          <p className="text-xl text-brand-white/70 mb-12 max-w-xl mx-auto font-light">
            Your style speaks before you do. Make sure it says something.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              to="/shop"
              className="w-full sm:w-auto bg-brand-white text-brand-black px-12 py-5 font-bold uppercase tracking-widest hover:bg-brand-white/90 transition-all"
            >
              Shop Now
            </Link>
            <a
              href="#"
              className="w-full sm:w-auto border border-brand-white/20 text-brand-white px-12 py-5 font-bold uppercase tracking-widest hover:bg-brand-white/10 transition-all flex items-center justify-center gap-3"
            >
              <Instagram size={20} /> Follow on Instagram
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
