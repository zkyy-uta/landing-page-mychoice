/**
 * WaveLayer Component
 * 
 * Individual wave path renderer that generates SVG path data and applies visual styling.
 * This component is designed to be used within the WaveBackground container where
 * multiple layers are stacked with different opacities, speeds, and vertical offsets
 * to create depth in the wave animation.
 * 
 * **Validates: Requirements 1.1, 1.3, 2.1, 2.2, 2.3, 3.5**
 */

import { useEffect, useState } from 'react';
import { generateWavePath } from '@/utils/wavePathGenerator';
import type { WaveLayerProps } from './wave.types';

/**
 * WaveLayer Component
 * 
 * Renders a single animated wave as an SVG path element. The wave is generated
 * using cubic Bezier curves for smooth, organic motion. Each layer can have
 * different amplitude, speed, and color properties to create visual depth.
 * 
 * @param props - WaveLayerProps containing layer configuration
 * @returns SVG path element with generated wave shape
 */
export function WaveLayer({
  layerId,
  layerIndex,
  color,
  opacity,
  speedMultiplier,
  amplitudeMultiplier,
  yOffset,
}: WaveLayerProps) {
  const [pathData, setPathData] = useState<string>('');

  // Calculate responsive wave parameters based on viewport
  useEffect(() => {
    function updateWavePath() {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Responsive wavelength: shorter on mobile, longer on desktop
      const baseWavelength = viewportWidth < 768 ? 300 : 500;
      
      // Responsive amplitude: smaller on mobile, larger on desktop
      const baseAmplitude = viewportWidth < 768 ? 40 : 60;
      
      // Apply layer-specific amplitude multiplier
      const amplitude = baseAmplitude * amplitudeMultiplier;
      
      // Calculate phase offset based on layer index for staggered waves
      const phase = (layerIndex * Math.PI) / 4;
      
      // Generate SVG path string
      const path = generateWavePath(
        viewportWidth,
        viewportHeight + yOffset,
        amplitude,
        baseWavelength,
        phase
      );
      
      setPathData(path);
    }

    // Initial path generation
    updateWavePath();

    // Update path on window resize with debounce
    let resizeTimeout: number;
    function handleResize() {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(updateWavePath, 300);
    }

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [layerIndex, amplitudeMultiplier, yOffset]);

  return (
    <path
      d={pathData}
      fill={color}
      opacity={opacity}
      style={{ willChange: 'transform' }}
      data-wave-layer={layerId}
      data-layer-index={layerIndex}
      data-speed-multiplier={speedMultiplier}
    />
  );
}
