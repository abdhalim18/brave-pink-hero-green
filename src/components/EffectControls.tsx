'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import ColorPicker from './ColorPicker';

export type ColorStop = {
  id: string;
  color: string;
  position: number;
};

export type EffectType = 'duotone' | 'tritone' | 'gradient';

interface EffectControlsProps {
  effectType: EffectType;
  colorStops: ColorStop[];
  onEffectChange: (effect: { type: EffectType; colors: ColorStop[] }) => void;
}

const EffectControls: React.FC<EffectControlsProps> = ({
  effectType: initialEffectType = 'duotone',
  colorStops: initialColorStops = [
    { id: '1', color: '#3b82f6', position: 0 },
    { id: '2', color: '#8b5cf6', position: 100 },
  ],
  onEffectChange,
}) => {
  const [effectType, setEffectType] = useState<EffectType>(initialEffectType);
  const [colorStops, setColorStops] = useState<ColorStop[]>(initialColorStops);

  // Update local state when props change
  useEffect(() => {
    setEffectType(initialEffectType);
  }, [initialEffectType]);

  useEffect(() => {
    setColorStops(initialColorStops);
  }, [initialColorStops]);

  // Handle effect type change
  const handleEffectTypeChange = useCallback((type: EffectType) => {
    setEffectType(type);
    onEffectChange({
      type,
      colors: colorStops,
    });
  }, [colorStops, onEffectChange]);

  // Handle color change for a specific stop
  const handleColorChange = useCallback((id: string, color: string) => {
    const newColorStops = colorStops.map(stop => 
      stop.id === id ? { ...stop, color } : stop
    );
    setColorStops(newColorStops);
    
    onEffectChange({
      type: effectType,
      colors: newColorStops,
    });
  }, [colorStops, effectType, onEffectChange]);

  // Handle position change for a specific stop
  const handlePositionChange = useCallback((id: string, position: number) => {
    const newColorStops = colorStops.map(stop => 
      stop.id === id ? { ...stop, position } : stop
    ).sort((a, b) => a.position - b.position);
    
    setColorStops(newColorStops);
    onEffectChange({
      type: effectType,
      colors: newColorStops,
    });
  }, [colorStops, effectType, onEffectChange]);

  // Add a new color stop
  const addColorStop = useCallback(() => {
    const newStop: ColorStop = {
      id: Date.now().toString(),
      color: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`,
      position: Math.floor(Math.random() * 100),
    };
    
    const newColorStops = [...colorStops, newStop].sort((a, b) => a.position - b.position);
    setColorStops(newColorStops);
    
    onEffectChange({
      type: effectType,
      colors: newColorStops,
    });
  }, [colorStops, effectType, onEffectChange]);

  // Remove a color stop
  const removeColorStop = useCallback((id: string) => {
    if (colorStops.length <= 2) return; // Prevent removing the last two stops
    
    const newColorStops = colorStops.filter(stop => stop.id !== id);
    setColorStops(newColorStops);
    
    onEffectChange({
      type: effectType,
      colors: newColorStops,
    });
  }, [colorStops, effectType, onEffectChange]);

  // Generate gradient preview style
  const gradientStyle = {
    background: `linear-gradient(to right, ${colorStops.map(stop => `${stop.color} ${stop.position}%`).join(', ')})`,
  };

  return (
    <div className="space-y-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Effect Type</h3>
        <div className="grid grid-cols-3 gap-2">
          {(['duotone', 'tritone', 'gradient'] as EffectType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleEffectTypeChange(type)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                effectType === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Preview
        </h3>
        <div 
          className="w-full h-12 rounded-md mb-4 border border-gray-200 dark:border-gray-700" 
          style={gradientStyle}
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Color Stops
          </h3>
          <button
            type="button"
            onClick={addColorStop}
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
            disabled={colorStops.length >= 5}
          >
            Add Stop
          </button>
        </div>

        <div className="space-y-4">
          {colorStops.map((stop) => (
            <div key={stop.id} className="flex items-center space-x-3">
              <ColorPicker
                color={stop.color}
                onChange={(color) => handleColorChange(stop.id, color)}
              />
              <div className="flex-1 flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={stop.position}
                  onChange={(e) => handlePositionChange(stop.id, parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-xs w-8 text-center text-gray-600 dark:text-gray-400">
                  {stop.position}%
                </span>
              </div>
              {colorStops.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeColorStop(stop.id)}
                  className="text-red-500 hover:text-red-700"
                  aria-label="Remove color stop"
                >
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-4 w-4" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" 
                    />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EffectControls;
