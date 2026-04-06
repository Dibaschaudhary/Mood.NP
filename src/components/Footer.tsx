import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-black border-t border-brand-white/10 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2">
          <Link to="/" className="text-3xl font-black tracking-tighter mb-6 block">
            MOOD<span className="text-brand-white/50">.NP</span>
          </Link>
          <p className="text-brand-white/60 max-w-sm mb-8 leading-relaxed">
            Not just clothing. This is attitude, identity, and expression built for the streets of Nepal.
          </p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-brand-white/60 transition-colors"><Instagram size={20} /></a>
            <a href="#" className="hover:text-brand-white/60 transition-colors"><Facebook size={20} /></a>
            <a href="#" className="hover:text-brand-white/60 transition-colors"><Twitter size={20} /></a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-widest mb-6">Shop</h4>
          <ul className="space-y-4 text-brand-white/60 text-sm">
            <li><Link to="/shop" className="hover:text-brand-white transition-colors">All Collections</Link></li>
            <li><Link to="/shop?category=Oversized Tees" className="hover:text-brand-white transition-colors">Oversized Tees</Link></li>
            <li><Link to="/shop?category=Hoodies" className="hover:text-brand-white transition-colors">Hoodies</Link></li>
            <li><Link to="/shop?category=New Drops" className="hover:text-brand-white transition-colors">New Drops</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-widest mb-6">Support</h4>
          <ul className="space-y-4 text-brand-white/60 text-sm">
            <li><Link to="/about" className="hover:text-brand-white transition-colors">Our Story</Link></li>
            <li><Link to="/contact" className="hover:text-brand-white transition-colors">Contact Us</Link></li>
            <li><a href="#" className="hover:text-brand-white transition-colors">Shipping & Returns</a></li>
            <li><a href="#" className="hover:text-brand-white transition-colors">Size Guide</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-brand-white/5 flex flex-col md:row justify-between items-center gap-4">
        <p className="text-brand-white/40 text-xs">
          © {new Date().getFullYear()} MOOD NEPAL. ALL RIGHTS RESERVED.
        </p>
        <div className="flex gap-6 text-brand-white/40 text-xs">
          <a href="#" className="hover:text-brand-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-brand-white transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
}
