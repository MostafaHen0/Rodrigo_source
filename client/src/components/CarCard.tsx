import { motion } from "framer-motion";
import type { Car } from "@shared/schema";

interface CarCardProps {
  car: Car;
  index: number;
}

export function CarCard({ car, index }: CarCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="group relative overflow-hidden bg-secondary border border-white/5 hover:border-primary/50 transition-colors duration-500"
    >
      <div className="aspect-[16/9] overflow-hidden">
        <img 
          src={car.imageUrl} 
          alt={car.model} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
        />
      </div>
      
      <div className="p-6 md:p-8">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-xl md:text-2xl font-display font-semibold text-foreground">{car.model}</h3>
          <span className="text-primary font-mono text-lg">{car.price}</span>
        </div>
        
        <p className="text-muted-foreground text-sm leading-relaxed mb-6">
          {car.description}
        </p>

        <a 
          href="https://t.me/ConzBot"
          target="_blank"
          rel="noopener noreferrer" 
          className="inline-flex items-center text-sm font-bold uppercase tracking-widest text-foreground group-hover:text-primary transition-colors"
        >
          Inquire <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
        </a>
      </div>
    </motion.div>
  );
}
