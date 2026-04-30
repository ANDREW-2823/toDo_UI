"use client";
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

const CustomSelect = ({ value, onChange, options, placeholder = "Select option", className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center justify-between w-full h-full px-4 
          bg-white/5 border border-white/10 rounded-xl
          text-xs font-black uppercase tracking-widest transition-all
          hover:bg-white/[0.08] hover:border-white/20
          ${isOpen ? "border-yellow-400/50 bg-white/[0.08] ring-4 ring-yellow-400/10" : "text-gray-400"}
        `}
      >
        <span className={selectedOption ? "text-white" : ""}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown 
          size={14} 
          className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-yellow-400" : "text-gray-600"}`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          className="
            absolute top-full left-0 w-full mt-2 z-[999999]
            bg-[#1a1a24] border border-white/20 
            rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,1)]
            overflow-visible animate-in fade-in zoom-in-95 duration-200
          "
        >
          <div className="py-2">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center justify-between px-4 py-3
                  text-[10px] font-black uppercase tracking-widest transition-all
                  ${value === option.value 
                    ? "bg-yellow-400 text-black" 
                    : "text-white/60 hover:bg-white/5 hover:text-white"}
                `}
              >
                <span>{option.label}</span>
                {value === option.value && <Check size={12} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
