'use client';

import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import components with no SSR
const ImageUpload = dynamic<{
  onImageLoad: (img: HTMLImageElement) => void;
}>(
  () => import('../components/ImageUpload') as Promise<{
    default: React.ComponentType<{
      onImageLoad: (img: HTMLImageElement) => void;
    }>;
  }>,
  { ssr: false }
);

const EffectControls = dynamic<{
  effectType: EffectType;
  colorStops: ColorStop[];
  onEffectChange: (effect: { type: EffectType; colors: ColorStop[] }) => void;
}>(
  () => import('../components/EffectControls') as Promise<{
    default: React.ComponentType<{
      effectType: EffectType;
      colorStops: ColorStop[];
      onEffectChange: (effect: { type: EffectType; colors: ColorStop[] }) => void;
    }>;
  }>,
  { 
    ssr: false,
    loading: () => <div>Loading effects...</div>
  }
);
import { motion } from 'framer-motion';

type EffectType = 'duotone' | 'tritone' | 'gradient';

interface ColorStop {
  color: string;
  position: number;
}

export default function Home() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [effect, setEffect] = useState<{
    type: EffectType;
    colors: ColorStop[];
  }>({
    type: 'duotone',
    colors: [
      { color: '#3b82f6', position: 0 },
      { color: '#8b5cf6', position: 100 },
    ],
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Process image when effect or image changes
  useEffect(() => {
    if (image && effect.colors.length >= 2) {
      processImage();
    }
  }, [effect, image]);

  const handleImageLoad = (img: HTMLImageElement) => {
    setImage(img);
  };

  const processImage = () => {
    if (!image || !canvasRef.current) return;
    
    setIsProcessing(true);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set canvas dimensions to match image
    canvas.width = image.width;
    canvas.height = image.height;
    
    // Draw original image
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Sort colors by position
    const sortedColors = [...effect.colors].sort((a, b) => a.position - b.position);
    
    // Convert hex colors to RGB
    const colorPoints = sortedColors.map(({ color }) => {
      const hex = color.replace('#', '');
      return {
        r: parseInt(hex.substring(0, 2), 16),
        g: parseInt(hex.substring(2, 4), 16),
        b: parseInt(hex.substring(4, 6), 16)
      };
    });
    
    // Apply effect to each pixel
    for (let i = 0; i < data.length; i += 4) {
      // Get grayscale value (luminance)
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      
      // Normalize to 0-1 range
      const t = gray / 255;
      
      // Find the two closest color points
      let startIdx = 0;
      let endIdx = sortedColors.length - 1;
      
      for (let j = 0; j < sortedColors.length - 1; j++) {
        const pos1 = sortedColors[j].position / 100;
        const pos2 = sortedColors[j + 1].position / 100;
        
        if (t >= pos1 && t <= pos2) {
          startIdx = j;
          endIdx = j + 1;
          break;
        }
      }
      
      // Calculate interpolation factor
      const pos1 = sortedColors[startIdx].position / 100;
      const pos2 = sortedColors[endIdx].position / 100;
      const factor = (t - pos1) / (pos2 - pos1);
      
      // Interpolate between the two colors
      const startColor = colorPoints[startIdx];
      const endColor = colorPoints[endIdx];
      
      data[i] = Math.round(startColor.r + (endColor.r - startColor.r) * factor);     // R
      data[i + 1] = Math.round(startColor.g + (endColor.g - startColor.g) * factor); // G
      data[i + 2] = Math.round(startColor.b + (endColor.b - startColor.b) * factor); // B
      // Alpha channel remains unchanged
    }
    
    // Put the processed image data back
    ctx.putImageData(imageData, 0, 0);
    
    // Convert canvas to data URL
    setProcessedImage(canvas.toDataURL('image/png'));
    setIsProcessing(false);
  };

  const handleEffectChange = (newEffect: { type: EffectType; colors: ColorStop[] }) => {
    setEffect(newEffect);
  };

  const downloadImage = () => {
    if (!processedImage) return;
    
    const link = document.createElement('a');
    link.download = `photo-effect-${new Date().getTime()}.png`;
    link.href = processedImage;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Brave Pink Hero Green Photo Editor</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Apply duotone, tritone, or custom gradient effects to your images
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column - Upload and Preview Side by Side */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Image Upload */}
              <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden h-full">
                <div className="px-4 py-5 sm:p-6 h-full flex flex-col">
                  <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Upload Image</h2>
                  <div className="flex-1 flex items-center justify-center min-h-[300px]">
                    <ImageUpload onImageLoad={handleImageLoad} />
                  </div>
                </div>
              </div>

              {/* Image Preview */}
              <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
                <div className="px-4 py-5 sm:p-6 h-full">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-white">Preview</h2>
                  </div>
                  
                  {isProcessing ? (
                    <div className="flex items-center justify-center h-[300px] bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  ) : processedImage ? (
                    <div className="relative h-[300px] flex items-center justify-center bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <img
                        src={processedImage}
                        alt="Processed preview"
                        className="max-w-full max-h-full object-contain p-2"
                      />
                      <div className="absolute bottom-4 right-4">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={downloadImage}
                          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg flex items-center justify-center w-10 h-10"
                          title="Download"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[300px] bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-400 dark:text-gray-500 p-4 text-center">
                      <svg 
                        className="w-12 h-12 mb-2 opacity-50" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={1.5} 
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
                        />
                      </svg>
                      <p className="text-sm">Your processed image will appear here</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <motion.div 
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Tips</h2>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span>Drag and drop an image or click to upload</span>
                </li>
                <li className="flex items-start">
                  <span className="text-purple-500 mr-2">•</span>
                  <span>Choose between duotone, tritone, or gradient effects</span>
                </li>
                <li className="flex items-start">
                  <span className="text-pink-500 mr-2">•</span>
                  <span>Adjust color stops and positions for custom effects</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span>Download your creation with the button below the preview</span>
                </li>
              </ul>
            </motion.div>
          </div>

          {/* Right column - Controls */}
          <div className="lg:col-span-1">
            <motion.div 
              className="sticky top-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <EffectControls
                effectType={effect.type}
                colorStops={effect.colors}
                onEffectChange={handleEffectChange}
              />
              
              {/* Hidden canvas for image processing */}
              <canvas ref={canvasRef} className="hidden" />
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
