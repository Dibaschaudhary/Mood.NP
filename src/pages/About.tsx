import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';

export default function About() {
  return (
    <div className="pt-32 pb-20">
      <section className="max-w-7xl mx-auto px-6 mb-32">
        <div className="max-w-4xl">
          <h1 className="text-6xl md:text-9xl font-black uppercase tracking-tighter mb-12 leading-none">
            More Than <br /> Just <span className="text-brand-white/40">Clothes</span>
          </h1>
          <p className="text-xl md:text-2xl text-brand-white/70 font-light leading-relaxed mb-12">
            This brand wasn’t created to sell T-shirts. It was built for people who feel something deeper. Late nights. Silent thoughts. Loud energy. Every piece carries a mood — something you don’t always say, but still want to show.
          </p>
        </div>
      </section>

      <section className="relative h-[70vh] overflow-hidden mb-32">
        <img
          src="https://picsum.photos/seed/about-mood/1920/1080?grayscale"
          alt="About Mood"
          className="w-full h-full object-cover opacity-60"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-transparent to-brand-black/40" />
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <h2 className="text-4xl md:text-7xl font-black uppercase tracking-tighter text-center max-w-4xl">
            We’re not here to fit in. We’re here to stand out — quietly, confidently.
          </h2>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 mb-32 grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tighter mb-10">Our Philosophy</h2>
          <div className="space-y-8 text-brand-white/60 text-lg leading-relaxed font-light">
            <p>
              In a world of fast fashion and fleeting trends, we choose to slow down. We focus on the details that matter — the weight of the fabric, the precision of the cut, and the message behind the design.
            </p>
            <p>
              MOOD was born in the heart of Kathmandu, inspired by the raw energy of the streets and the quiet resilience of its people. We don't just design for Nepal; we design for the vibe of the streets, for the late-night thinkers, and the unapologetic creators.
            </p>
            <p>
              Every drop is limited. Every piece is a statement. We don't believe in mass production; we believe in creating something that feels personal, something that you can truly own.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-8">
            <div className="aspect-[3/4] bg-brand-grey overflow-hidden">
              <img src="https://picsum.photos/seed/mood-1/600/800" alt="Mood 1" className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
            </div>
            <div className="aspect-square bg-brand-grey overflow-hidden">
              <img src="https://picsum.photos/seed/mood-2/600/600" alt="Mood 2" className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
            </div>
          </div>
          <div className="space-y-8 pt-12">
            <div className="aspect-square bg-brand-grey overflow-hidden">
              <img src="https://picsum.photos/seed/mood-3/600/600" alt="Mood 3" className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
            </div>
            <div className="aspect-[3/4] bg-brand-grey overflow-hidden">
              <img src="https://picsum.photos/seed/mood-4/600/800" alt="Mood 4" className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-32 border-t border-brand-white/10 text-center">
        <h2 className="text-3xl font-black uppercase tracking-tighter mb-12">Join the Movement</h2>
        <div className="flex flex-wrap justify-center gap-12">
          <div className="text-center">
            <p className="text-5xl font-black mb-2">10K+</p>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Real Ones</p>
          </div>
          <div className="text-center">
            <p className="text-5xl font-black mb-2">50+</p>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Unique Drops</p>
          </div>
          <div className="text-center">
            <p className="text-5xl font-black mb-2">100%</p>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Nepal Made</p>
          </div>
        </div>
      </section>
    </div>
  );
}
