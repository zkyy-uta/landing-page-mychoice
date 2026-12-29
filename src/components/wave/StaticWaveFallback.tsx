/**
 * StaticWaveFallback Component
 *
 * Renders a static, non-animated wave background using CSS gradients.
 * Used when prefers-reduced-motion is enabled or when GSAP animation
 * is not available. Provides a subtle decorative effect without motion.
 *
 * **Validates: Requirements 6.1, 6.2, 8.2, 8.4**
 */

import { useMemo } from 'react';
import './wave.css';
import { useThemeColors } from '@/hooks/useThemeColors';

/**
 * Props for StaticWaveFallback (currently none required, but extensible)
 */
export interface StaticWaveFallbackProps {
  /** Additional CSS class names */
  className?: string;
}

/**
 * Static wave fallback component that renders a CSS gradient background.
 * Uses theme-aware colors and applies lower opacity for a subtle effect.
 * Marked as aria-hidden since it is purely decorative.
 */
export function StaticWaveFallback({ className }: StaticWaveFallbackProps) {
  const { waveColors, isDarkMode } = useThemeColors();

  // Build a linear gradient from bottom with wave-like color stops.
  const gradient = useMemo(() => {
    const colors = waveColors.length > 0 ? waveColors : ['#f3ecfe', '#e5d7fb', '#d8b4fe'];
    const colorStops = colors
      .map((color, index) => {
        const position = (index / Math.max(colors.length - 1, 1)) * 100;
        return `${color} ${position}%`;
      })
      .join(', ');

    return `linear-gradient(to bottom, ${colorStops})`;
  }, [waveColors]);

  // Opacity: 15% light mode, 25% dark mode
  const opacity = isDarkMode ? 0.25 : 0.15;

  return (
    <div
      className={`wave-static ${className ?? ''}`}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: gradient,
        opacity,
        pointerEvents: 'none',
        zIndex: 0,
        willChange: 'transform',
        transform: 'translateZ(0)',
      }}
    />
  );
}
