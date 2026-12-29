/**
 * TypeScript interfaces for Wave Background Animation Component
 * 
 * This file contains all type definitions for the wave animation system,
 * including component props, configuration objects, and state management.
 */

/**
 * Props for the main WaveBackground container component
 * 
 * **Validates: Requirements 7.6**
 */
export interface WaveBackgroundProps {
  /** Enable/disable animation (default: true) */
  enabled?: boolean;
  
  /** Override number of wave layers (default: auto based on viewport) */
  layerCount?: number;
  
  /** Animation speed multiplier (default: 1.0) */
  speedMultiplier?: number;
  
  /** Maximum amplitude in pixels (default: auto based on viewport) */
  maxAmplitude?: number;
}

/**
 * Props for individual WaveLayer component
 * Each layer renders a single animated SVG path
 * 
 * **Validates: Requirements 7.6**
 */
export interface WaveLayerProps {
  /** Layer id used as the GSAP animation target */
  layerId?: string;

  /** Layer index for stacking (0 = back, higher = front) */
  layerIndex: number;
  
  /** Base color from theme (CSS variable reference or hex) */
  color: string;
  
  /** Opacity value (0-1) */
  opacity: number;
  
  /** Animation speed multiplier relative to base speed */
  speedMultiplier: number;
  
  /** Wave amplitude multiplier relative to base amplitude */
  amplitudeMultiplier: number;
  
  /** Vertical offset in pixels */
  yOffset: number;
}

/**
 * Complete wave animation configuration
 * Contains all parameters needed to render and animate waves
 * 
 * **Validates: Requirements 8.5**
 */
export interface WaveConfig {
  /** Viewport-aware configuration */
  viewport: {
    width: number;
    height: number;
    isMobile: boolean;
  };
  
  /** Wave geometry parameters */
  geometry: {
    baseAmplitude: number; // Pixels
    baseWavelength: number; // Pixels
    layerCount: number; // 2-4 based on device
  };
  
  /** Animation timing configuration */
  timing: {
    baseSpeed: number; // Seconds for one cycle
    easing: string; // GSAP easing function
  };
  
  /** Layer-specific configurations */
  layers: WaveLayerConfig[];
}

/**
 * Configuration for a single wave layer
 * Defines visual and animation properties for each layer
 * 
 * **Validates: Requirements 8.5**
 */
export interface WaveLayerConfig {
  /** Unique identifier for this layer */
  id: string;
  
  /** CSS color value (hex, rgb, or CSS variable) */
  color: string;
  
  /** Opacity value (0-1) */
  opacity: number;
  
  /** Amplitude multiplier relative to base amplitude */
  amplitudeMultiplier: number;
  
  /** Speed multiplier relative to base speed */
  speedMultiplier: number;
  
  /** Vertical offset in pixels from top */
  yOffset: number;
  
  /** Stacking order (higher = front) */
  zIndex: number;
}

/**
 * State management for WaveBackground component
 * Tracks theme, viewport, and accessibility preferences
 * 
 * **Validates: Requirements 8.5**
 */
export interface WaveState {
  /** Current theme mode */
  isDarkMode: boolean;
  
  /** Mobile viewport detection */
  isMobile: boolean;
  
  /** User motion preference */
  prefersReducedMotion: boolean;
  
  /** Current number of active layers */
  layerCount: number;
}
