import { useState } from 'react';
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter, Send } from 'lucide-react';
import { motion } from 'motion/react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="pt-32 pb-20 max-w-7xl mx-auto px-6">
      <div className="mb-20">
        <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tighter mb-6 leading-none">
          Get in <span className="text-brand-white/40">Touch</span>
        </h1>
        <p className="text-brand-white/60 text-lg max-w-2xl leading-relaxed">
          Have a question about a drop? Need help with sizing? Or just want to say hi? We’re listening.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
        {/* Contact Info */}
        <div className="space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-brand-grey flex items-center justify-center rounded-full mb-6">
                <Mail size={20} />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40">Email Us</h4>
              <p className="text-lg font-bold">hello@mood.com.np</p>
              <p className="text-sm text-brand-white/60">We reply within 24 hours.</p>
            </div>

            <div className="space-y-4">
              <div className="w-12 h-12 bg-brand-grey flex items-center justify-center rounded-full mb-6">
                <Phone size={20} />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40">Call Us</h4>
              <p className="text-lg font-bold">+977 9800000000</p>
              <p className="text-sm text-brand-white/60">Mon - Fri, 10am - 6pm.</p>
            </div>

            <div className="space-y-4">
              <div className="w-12 h-12 bg-brand-grey flex items-center justify-center rounded-full mb-6">
                <MapPin size={20} />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40">Visit Us</h4>
              <p className="text-lg font-bold">Lazimpat, Kathmandu</p>
              <p className="text-sm text-brand-white/60">Nepal</p>
            </div>

            <div className="space-y-4">
              <div className="w-12 h-12 bg-brand-grey flex items-center justify-center rounded-full mb-6">
                <Instagram size={20} />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-white/40">Follow Us</h4>
              <div className="flex gap-4">
                <a href="#" className="hover:text-brand-white/60 transition-colors"><Instagram size={20} /></a>
                <a href="#" className="hover:text-brand-white/60 transition-colors"><Facebook size={20} /></a>
                <a href="#" className="hover:text-brand-white/60 transition-colors"><Twitter size={20} /></a>
              </div>
            </div>
          </div>

          <div className="aspect-video bg-brand-grey overflow-hidden grayscale border border-brand-white/10">
            <img
              src="https://picsum.photos/seed/kathmandu-map/1200/800?blur=2"
              alt="Map"
              className="w-full h-full object-cover opacity-60"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-brand-grey/20 p-10 lg:p-16 border border-brand-white/5">
          <h3 className="text-3xl font-black uppercase tracking-tighter mb-10">Send a Message</h3>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Full Name</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-transparent border-b border-brand-white/20 py-3 focus:outline-none focus:border-brand-white transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Email Address</label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-transparent border-b border-brand-white/20 py-3 focus:outline-none focus:border-brand-white transition-colors"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Subject</label>
              <input
                required
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full bg-transparent border-b border-brand-white/20 py-3 focus:outline-none focus:border-brand-white transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-brand-white/40">Message</label>
              <textarea
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full bg-transparent border-b border-brand-white/20 py-3 focus:outline-none focus:border-brand-white transition-colors resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-brand-white text-brand-black py-5 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-3 hover:bg-brand-white/90 transition-all"
            >
              <Send size={18} /> Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
