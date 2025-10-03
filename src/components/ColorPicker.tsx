'use client';

import React, { useState, useEffect, useRef } from 'react';
import { HexColorPicker } from 'react-colorful';
import { motion, AnimatePresence } from 'framer-motion';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  label?: string;
  className?: string;
}

export default function ColorPicker({ color, onChange, label, className = '' }: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalColor, setInternalColor] = useState(color);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Keep internal state in sync with parent
  useEffect(() => {
    setInternalColor(color);
  }, [color]);

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleColorChange = (newColor: string) => {
    setInternalColor(newColor);
    onChange(newColor);
  };

  return (
    <div className={`relative ${className}`} ref={pickerRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center space-x-2 p-2 rounded-md border border-gray-300 dark:border-gray-600 
                 bg-white dark:bg-gray-800 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <div 
          className="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-600"
          style={{ backgroundColor: internalColor }}
        />
        <span className="text-sm font-mono text-gray-700 dark:text-gray-300">
          {internalColor.toUpperCase()}
        </span>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute z-10 mt-2 origin-top-left left-0"
          >
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-3 border border-gray-200 dark:border-gray-700">
              <HexColorPicker 
                color={internalColor} 
                onChange={handleColorChange} 
                className="!w-full !h-32"
              />
              <div className="mt-3 flex items-center">
                <div 
                  className="w-6 h-6 rounded border border-gray-200 dark:border-gray-600 mr-2"
                  style={{ backgroundColor: internalColor }}
                />
                <input
                  type="text"
                  value={internalColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="flex-1 text-sm font-mono px-2 py-1 border border-gray-300 dark:border-gray-600 
                           rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              <div className="mt-3 grid grid-cols-6 gap-1">
                {[
                  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD', '#FF9F1C',
                  '#2EC4B6', '#E71D36', '#011627', '#41B3A3', '#E8A87C', '#C38D9E',
                  '#FFFFFF', '#F8F9FA', '#E9ECEF', '#DEE2E6', '#000000', '#212529'
                ].map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    className="w-6 h-6 rounded border border-gray-200 dark:border-gray-600"
                    style={{ backgroundColor: swatch }}
                    onClick={() => handleColorChange(swatch)}
                    title={swatch}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
