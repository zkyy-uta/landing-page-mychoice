import { useState, useEffect, useMemo } from 'react';
import type { WaveConfig, WaveLayerConfig } from '@/components/wave/wave.types';

/**
 * Custom hook for responsive wave configuration
 * Returns viewport-based WaveConfig with mobile/desktop optimizations
 * 
 * **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6**
 */
export function useResponsiveWaveConfig(): WaveConfig {
  // Track viewport dimensions
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  // Determine if mobile viewport (<768px)
  const isMobile = viewport.width < 768;

  // Handle window resize with 300ms debounce
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setViewport({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      }, 300);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Generate WaveConfig based on viewport
  const config = useMemo((): WaveConfig => {
    if (isMobile) {
      // Mobile configuration (<768px)
      const layers: WaveLayerConfig[] = [
        {
          id: 'mobile-back',
          color: 'rgb(var(--c-primary-soft))',
          opacity: 0.15,
          amplitudeMultiplier: 0.8,
          speedMultiplier: 0.6,
          yOffset: 100,
          zIndex: 1,
        },
        {
          id: 'mobile-front',
          color: 'rgb(var(--c-primary-tint))',
          opacity: 0.25,
          amplitudeMultiplier: 1.0,
          speedMultiplier: 1.0,
          yOffset: 150,
          zIndex: 2,
        },
      ];

      return {
        viewport: {
          width: viewport.width,
          height: viewport.height,
          isMobile: true,
        },
        geometry: {
          baseAmplitude: 40,
          baseWavelength: 300,
          layerCount: 2,
        },
        timing: {
          baseSpeed: 25,
          easing: 'none',
        },
        layers,
      };
    } else {
      // Desktop configuration (≥768px)
      const layers: WaveLayerConfig[] = [
        {
          id: 'desktop-back',
          color: 'rgb(var(--c-primary-soft))',
          opacity: 0.12,
          amplitudeMultiplier: 0.8,
          speedMultiplier: 0.6,
          yOffset: 50,
          zIndex: 1,
        },
        {
          id: 'desktop-middle-back',
          color: 'rgb(var(--c-primary-tint))',
          opacity: 0.18,
          amplitudeMultiplier: 1.0,
          speedMultiplier: 1.0,
          yOffset: 100,
          zIndex: 2,
        },
        {
          id: 'desktop-middle-front',
          color: '#d8b4fe',
          opacity: 0.25,
          amplitudeMultiplier: 1.2,
          speedMultiplier: 1.4,
          yOffset: 150,
          zIndex: 3,
        },
        {
          id: 'desktop-accent',
          color: '#fcc5e9',
          opacity: 0.10,
          amplitudeMultiplier: 0.6,
          speedMultiplier: 0.8,
          yOffset: 200,
          zIndex: 4,
        },
      ];

      return {
        viewport: {
          width: viewport.width,
          height: viewport.height,
          isMobile: false,
        },
        geometry: {
          baseAmplitude: 60,
          baseWavelength: 500,
          layerCount: 4,
        },
        timing: {
          baseSpeed: 20,
          easing: 'none',
        },
        layers,
      };
    }
  }, [viewport.width, viewport.height, isMobile]);

  return config;
}
