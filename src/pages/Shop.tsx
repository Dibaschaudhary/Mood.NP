import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, X, ChevronDown, Search } from 'lucide-react';
import { PRODUCTS } from '../constants';
import ProductCard from '../components/ProductCard';
import { cn } from '../lib/utils';

const CATEGORIES = ['All', 'Oversized Tees', 'Hoodies', 'Minimal Essentials', 'New Drops'];
const SIZES = ['All', 'S', 'M', 'L', 'XL'];
const PRICE_RANGES = [
  { label: 'All', min: 0, max: 100000 },
  { label: 'Under NPR 1500', min: 0, max: 1500 },
  { label: 'NPR 1500 - 2500', min: 1500, max: 2500 },
  { label: 'NPR 2500 - 4000', min: 2500, max: 4000 },
  { label: 'Over NPR 4000', min: 4000, max: 100000 },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategory = searchParams.get('category') || 'All';
  const activeSize = searchParams.get('size') || 'All';
  const activePriceRange = searchParams.get('price') || 'All';

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(product => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      const matchesSize = activeSize === 'All' || product.sizes.includes(activeSize);
      const priceRange = PRICE_RANGES.find(r => r.label === activePriceRange);
      const matchesPrice = !priceRange || (product.price >= priceRange.min && product.price <= priceRange.max);
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSize && matchesPrice && matchesSearch;
    });
  }, [activeCategory, activeSize, activePriceRange, searchQuery]);

  const updateFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === 'All') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchQuery('');
  };

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-12">
        <div>
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-4">
            The <span className="text-brand-white/40">Shop</span>
          </h1>
          <p className="text-brand-white/60 max-w-md">
            Street-ready essentials designed for the bold. Minimalist aesthetics, premium quality.
          </p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-grow md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-white/40" size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-brand-grey/50 border border-brand-white/10 rounded-none py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-brand-white/40 transition-colors"
            />
          </div>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="bg-brand-white text-brand-black px-6 py-3 font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-brand-white/90 transition-colors"
          >
            <Filter size={16} /> Filter
          </button>
        </div>
      </div>

      {/* Filter Sidebar/Drawer */}
      <AnimatePresence>
        {isFilterOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-12 border-b border-brand-white/10"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 py-10">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40 mb-6">Category</h4>
                <div className="flex flex-wrap gap-3">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => updateFilter('category', cat)}
                      className={cn(
                        "px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-all",
                        activeCategory === cat ? "bg-brand-white text-brand-black border-brand-white" : "border-brand-white/10 hover:border-brand-white/40"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40 mb-6">Size</h4>
                <div className="flex flex-wrap gap-3">
                  {SIZES.map(size => (
                    <button
                      key={size}
                      onClick={() => updateFilter('size', size)}
                      className={cn(
                        "w-12 h-12 flex items-center justify-center text-xs font-bold uppercase border transition-all",
                        activeSize === size ? "bg-brand-white text-brand-black border-brand-white" : "border-brand-white/10 hover:border-brand-white/40"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40 mb-6">Price Range</h4>
                <div className="flex flex-col gap-2">
                  {PRICE_RANGES.map(range => (
                    <button
                      key={range.label}
                      onClick={() => updateFilter('price', range.label)}
                      className={cn(
                        "text-left py-2 text-sm transition-colors",
                        activePriceRange === range.label ? "text-brand-white font-bold" : "text-brand-white/40 hover:text-brand-white"
                      )}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end pb-8">
              <button
                onClick={clearFilters}
                className="text-xs font-bold uppercase tracking-widest text-brand-white/40 hover:text-brand-white transition-colors flex items-center gap-2"
              >
                <X size={14} /> Clear All Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-40 text-center">
          <h3 className="text-2xl font-bold uppercase tracking-tighter mb-4">No products found</h3>
          <p className="text-brand-white/40 mb-8">Try adjusting your filters or search query.</p>
          <button
            onClick={clearFilters}
            className="bg-brand-white text-brand-black px-8 py-4 font-bold uppercase tracking-widest text-xs"
          >
            Reset Shop
          </button>
        </div>
      )}
    </div>
  );
}
