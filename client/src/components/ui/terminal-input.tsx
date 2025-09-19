import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TerminalInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
}

const TerminalInput = ({ 
  label, 
  value, 
  onChange, 
  type = "text", 
  placeholder, 
  disabled = false 
}: TerminalInputProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className="space-y-2">
      <label className="text-cyan-400 text-xs font-mono tracking-wider">
        {label}:
      </label>
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-black/80 border border-cyan-500/50 text-cyan-400 p-3 
                   font-mono text-sm focus:outline-none focus:border-cyan-400
                   placeholder:text-cyan-700 disabled:opacity-50
                   transition-all duration-300"
        />
        <AnimatePresence>
          {focused && (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ scaleX: 0 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 origin-left"
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TerminalInput;
