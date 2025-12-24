import { Navigation } from "@/components/Navigation";
import { CarCard } from "@/components/CarCard";
import { useCars } from "@/hooks/use-cars";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Calendar, Zap, Star } from "lucide-react";

export default function Home() {
  const { data: cars } = useCars();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10" />
          <div className="absolute inset-0 bg-black/40 z-10" />
          {/* dark luxury porsche abstract background */}
          <img 
            src="https://pixabay.com/get/g6df0965a858fa776d89a75b32a13f91a877bb406f975e21e675ac745610bf0e693490eafb1a3eceb09b3bb50efde2476e0a21ee8de243e256d3cd8f2c01313c4_1280.jpg" 
            alt="Hero Background" 
            className="w-full h-full object-cover object-center scale-105 animate-slow-zoom"
          />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "out" }}
          >
            <h2 className="text-primary font-mono text-sm uppercase tracking-[0.3em] mb-6">The Essence of Performance</h2>
            <h1 className="text-5xl md:text-7xl lg:text-9xl font-display font-bold text-white mb-8 tracking-tighter">
              CONZ BOT
            </h1>
            <p className="text-lg md:text-xl text-neutral-300 max-w-2xl mx-auto mb-10 font-light leading-relaxed">
              Experience the legacy of engineering excellence directly on Telegram. 
              Schedule service, explore the showroom, and access exclusive benefits.
            </p>
            
            <motion.a
              href="https://t.me/ConzBot"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-3 bg-primary hover:bg-primary/90 text-white px-8 py-4 text-sm font-bold uppercase tracking-widest transition-all shadow-[0_0_20px_-5px_var(--primary)]"
            >
              Start Experience <ArrowRight className="w-4 h-4" />
            </motion.a>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 md:py-32 bg-secondary/30 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                icon: <Zap className="w-8 h-8 text-primary" />,
                title: "Instant Access",
                desc: "Browse our complete inventory directly from Telegram with real-time updates."
              },
              {
                icon: <Calendar className="w-8 h-8 text-primary" />,
                title: "Service Booking",
                desc: "Schedule maintenance appointments effortlessly with smart calendar integration."
              },
              {
                icon: <ShieldCheck className="w-8 h-8 text-primary" />,
                title: "Premium Support",
                desc: "Direct line to our concierge team for immediate assistance and inquiries."
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2, duration: 0.6 }}
                viewport={{ once: true }}
                className="group p-8 bg-background border border-white/5 hover:border-primary/30 transition-colors"
              >
                <div className="mb-6 bg-secondary w-16 h-16 flex items-center justify-center rounded-none group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-display font-bold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Showroom Section */}
      <section id="showroom" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6"
          >
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">The Collection</h2>
              <div className="h-1 w-20 bg-primary"></div>
            </div>
            <p className="text-muted-foreground max-w-md text-right md:text-left">
              A curated selection of vehicles that define the standard of automotive perfection.
            </p>
          </motion.div>

          {cars ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {cars.map((car, index) => (
                <CarCard key={car.id} car={car} index={index} />
              ))}
            </div>
          ) : (
            /* Empty State / Loading Placeholder */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-secondary h-[400px] w-full border border-white/5" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay"></div>
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <Star className="w-12 h-12 mx-auto mb-8 text-black/20" />
          <h2 className="text-4xl md:text-6xl font-display font-bold mb-8">Ready to Drive?</h2>
          <p className="text-xl text-white/90 mb-10 font-light max-w-2xl mx-auto">
            Join the exclusive community of Conz owners and enthusiasts. 
            Your journey begins with a single click.
          </p>
          <a
            href="https://t.me/ConzBot"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-white text-primary px-10 py-4 font-bold uppercase tracking-widest hover:bg-neutral-100 transition-colors shadow-xl"
          >
            Launch Conz Bot
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-2xl font-display font-bold tracking-wider">CONZ</div>
          <div className="text-sm text-neutral-500 font-mono">
            &copy; {new Date().getFullYear()} Conz Bot. All rights reserved.
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-neutral-500 hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="text-neutral-500 hover:text-primary transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
