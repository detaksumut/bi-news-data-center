import { Link, useLocation } from 'react-router-dom';
import { Database, Search, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '../ui/Logo';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Beranda', href: '/' },
    { name: 'Pusat Data', href: '/pusat-data' },
    { name: 'Cek Fakta', href: '/pusat-data?tab=fact-check' },
    { name: 'Visual Data', href: '/pusat-data?tab=visual' },
    { name: 'Uji Konstitusi', href: '/admin' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A] text-white border-b-4 border-[#E11D48] h-20">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        <Link to="/" className="group">
          <Logo className="text-white bg-transparent" />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className={cn(
                "text-xs font-bold uppercase tracking-wider transition-colors hover:text-[#E11D48]",
                location.pathname === link.href ? "text-[#E11D48]" : "text-white/80"
              )}
            >
              {link.name}
            </Link>
          ))}
          <div className="h-6 w-[1px] bg-white/20 mx-2" />
          <div className="text-right">
            <div className="text-sm font-bold leading-tight">PUSAT DATA & FAKTA NASIONAL</div>
            <div className="text-[10px] text-white/50 leading-tight">Uji Kebijakan & Konstitusi</div>
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden p-2 text-gray-600" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-20 left-0 right-0 bg-white border-b border-gray-100 shadow-xl md:hidden"
          >
            <div className="px-4 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="text-lg font-semibold text-gray-900 py-2 border-b border-gray-50"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/pusat-data"
                className="flex items-center justify-center gap-2 bg-emerald-600 text-white py-4 rounded-xl font-bold"
                onClick={() => setIsOpen(false)}
              >
                <Database size={20} />
                Buka Pusat Data
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
