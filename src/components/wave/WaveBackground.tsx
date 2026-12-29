/**
 * WaveBackground Container Component
 *
 * Main container for the wave background animation. Orchestrates multiple
 * WaveLayer components with theme-aware colors, responsive configuration,
 * and GSAP animation. Includes graceful degradation for reduced motion
 * preferences and error boundaries.
 *
 * **Validates: Requirements 1.1, 1.2, 3.1, 3.2, 3.3, 3.4, 4.2, 6.1, 6.3, 7.6**
 */

import { useEffect, useMemo, useState } from 'react';
import './wave.css';
import { useResponsiveWaveConfig } from '@/hooks/useResponsiveWaveConfig';
import { useThemeColors } from '@/hooks/useThemeColors';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';
import { useWaveAnimation } from '@/hooks/useWaveAnimation';
import { WaveLayer } from './WaveLayer';
import { StaticWaveFallback } from './StaticWaveFallback';
import type { WaveBackgroundProps } from './wave.types';

/**
 * WaveBackground Component
 *
 * Renders an animated SVG wave background with multiple layers, theme-aware
 * colors, and responsive configuration. Automatically disables animation
 * when prefers-reduced-motion is enabled, showing a static fallback instead.
 *
 * @param props - WaveBackgroundProps containing configuration options
 * @returns SVG container with animated wave layers or static fallback
 *
 * @example
 * ```tsx
 * <WaveBackground enabled={true} layerCount={4} speedMultiplier={1.0} />
 * ```
 */
export function WaveBackground({
  enabled = true,
  layerCount,
  speedMultiplier,
  maxAmplitude,
}: WaveBackgroundProps) {
  const config = useResponsiveWaveConfig();
  const { waveColors } = useThemeColors();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [reducedComplexity, setReducedComplexity] = useState(false);

  // Override layer count if prop is provided
  const effectiveLayerCount = layerCount ?? config.geometry.layerCount;

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    // Initial check
    setPrefersReducedMotion(mediaQuery.matches);

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // Determine if animation should be active
  const isAnimationEnabled = enabled && !prefersReducedMotion;

  // Listen for low FPS events and reduce complexity once
  useEffect(() => {
    if (!isAnimationEnabled || reducedComplexity) return;

    const handleReduceComplexity = () => setReducedComplexity(true);
    window.addEventListener('wave:reduce-complexity', handleReduceComplexity);

    return () => {
      window.removeEventListener('wave:reduce-complexity', handleReduceComplexity);
    };
  }, [isAnimationEnabled, reducedComplexity]);

  // Apply theme colors and optional overrides to layer configs
  const layers = useMemo(() => {
    const visibleLayerCount = reducedComplexity
      ? Math.min(effectiveLayerCount, 2)
      : effectiveLayerCount;
    const speedScale = reducedComplexity ? 0.5 : 1;

    return config.layers.slice(0, visibleLayerCount).map((layer, index) => ({
      ...layer,
      color: waveColors.length > 0 ? waveColors[index % waveColors.length] : layer.color,
      speedMultiplier: (speedMultiplier ?? layer.speedMultiplier) * speedScale,
      amplitudeMultiplier: maxAmplitude
        ? maxAmplitude / 60 // Normalize against base desktop amplitude
        : layer.amplitudeMultiplier,
    }));
  }, [
    config.layers,
    effectiveLayerCount,
    speedMultiplier,
    maxAmplitude,
    waveColors,
    reducedComplexity,
  ]);

  // Create GSAP animation timeline and monitor its performance
  const { timelineRef } = useWaveAnimation(layers, isAnimationEnabled);
  usePerformanceMonitor(timelineRef, {
    enabled: isAnimationEnabled && !reducedComplexity,
  });

  // If animation is disabled or reduced motion, render static fallback
  if (!isAnimationEnabled) {
    return <StaticWaveFallback />;
  }

  return (
    <svg
      className="wave-background"
      data-wave-background
      aria-hidden="true"
      preserveAspectRatio="none"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      {layers.map((layer, index) => (
        <WaveLayer
          key={layer.id}
          layerId={layer.id}
          layerIndex={index}
          color={layer.color}
          opacity={layer.opacity}
          speedMultiplier={layer.speedMultiplier}
          amplitudeMultiplier={layer.amplitudeMultiplier}
          yOffset={layer.yOffset}
        />
      ))}
    </svg>
  );
}
