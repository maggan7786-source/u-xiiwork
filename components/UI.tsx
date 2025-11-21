import React from 'react';
import { motion } from 'framer-motion';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' }> = ({ className = '', variant = 'primary', ...props }) => {
  const baseStyle = "px-8 py-3 rounded-full font-medium transition-all duration-300 transform active:scale-95 shadow-md";
  const variants = {
    primary: "bg-uxii-green text-white hover:bg-uxii-dark hover:shadow-lg",
    outline: "border-2 border-uxii-green text-uxii-green hover:bg-uxii-green hover:text-white",
  };

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    />
  );
};

interface SliderProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  minLabel?: string;
  maxLabel?: string;
  subtext?: string;
}

export const RangeSlider: React.FC<SliderProps> = ({ label, value, onChange, minLabel = "低", maxLabel = "高", subtext }) => {
  return (
    <div className="mb-6 p-4 bg-white/50 backdrop-blur-sm rounded-xl border border-uxii-mist">
      <div className="flex justify-between items-end mb-2">
        <label className="text-lg font-serif text-uxii-dark font-medium">{label}</label>
        <span className="text-2xl font-bold text-uxii-green">{value}</span>
      </div>
      {subtext && <p className="text-sm text-stone-500 mb-3 italic">{subtext}</p>}
      <input
        type="range"
        min="1"
        max="10"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-uxii-mist rounded-lg appearance-none cursor-pointer accent-uxii-green"
      />
      <div className="flex justify-between text-xs text-stone-500 mt-2 font-sans">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
};

export const SectionTitle: React.FC<{ children: React.ReactNode; subtitle?: string }> = ({ children, subtitle }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="mb-8 text-center"
  >
    <h2 className="text-3xl font-serif text-uxii-dark mb-2">{children}</h2>
    {subtitle && <p className="text-stone-600 font-sans">{subtitle}</p>}
    <div className="w-16 h-1 bg-uxii-greenLight mx-auto mt-4 rounded-full"></div>
  </motion.div>
);

export const SelectCard: React.FC<{ 
  label: string; 
  selected: boolean; 
  onClick: () => void;
  icon?: React.ReactNode;
}> = ({ label, selected, onClick, icon }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`
      cursor-pointer p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center h-32 transition-colors duration-300
      ${selected ? 'border-uxii-green bg-uxii-green/10 text-uxii-dark font-bold' : 'border-uxii-mist bg-white/40 text-stone-500'}
    `}
  >
    {icon && <div className="mb-2 text-uxii-green">{icon}</div>}
    <span>{label}</span>
  </motion.div>
);
