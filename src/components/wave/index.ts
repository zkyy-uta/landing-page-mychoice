/**
 * Wave Background Animation Component
 *
 * Barrel export file for wave animation components and types.
 * Provides a clean import interface for consuming code.
 *
 * @example
 * import { WaveBackground } from '@/components/wave';
 */

// Export all TypeScript interfaces
export type {
  WaveBackgroundProps,
  WaveLayerProps,
  WaveConfig,
  WaveLayerConfig,
  WaveState,
} from './wave.types';

// Export components
export { WaveLayer } from './WaveLayer';
export { WaveBackground } from './WaveBackground';
export { StaticWaveFallback } from './StaticWaveFallback';
export { WaveErrorBoundary } from './WaveErrorBoundary';
