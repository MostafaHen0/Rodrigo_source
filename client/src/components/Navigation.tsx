import { Link } from "wouter";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="text-2xl font-display font-bold tracking-wider hover:opacity-80 transition-opacity">
          CONZ
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest">Features</a>
          <a href="#showroom" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest">Showroom</a>
          <a 
            href="https://t.me/ConzBot" 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-sm transition-all duration-300 uppercase tracking-widest"
          >
            Start Bot
          </a>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-foreground p-2"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-white/5 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              <a 
                href="#features" 
                onClick={() => setIsOpen(false)}
                className="text-lg font-display text-muted-foreground hover:text-primary transition-colors"
              >
                Features
              </a>
              <a 
                href="#showroom" 
                onClick={() => setIsOpen(false)}
                className="text-lg font-display text-muted-foreground hover:text-primary transition-colors"
              >
                Showroom
              </a>
              <a 
                href="https://t.me/ConzBot" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-lg font-display text-primary font-bold"
              >
                Start Bot →
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
