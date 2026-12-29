/**
 * Example usage of useWaveAnimation hook
 * 
 * This example demonstrates how to use the useWaveAnimation hook
 * to create animated wave layers with GSAP.
 */

import { useState } from 'react';
import { useWaveAnimation } from './useWaveAnimation';
import { useResponsiveWaveConfig } from './useResponsiveWaveConfig';
import type { WaveLayerConfig } from '@/components/wave/wave.types';

/**
 * Example 1: Basic usage with static configuration
 */
export function BasicWaveExample() {
  const layers: WaveLayerConfig[] = [
    {
      id: 'wave-layer-1',
      color: '#f3ecfe',
      opacity: 0.15,
      amplitudeMultiplier: 1.0,
      speedMultiplier: 1.0,
      yOffset: 100,
      zIndex: 1,
    },
    {
      id: 'wave-layer-2',
      color: '#e5d7fb',
      opacity: 0.20,
      amplitudeMultiplier: 1.2,
      speedMultiplier: 1.4,
      yOffset: 150,
      zIndex: 2,
    },
  ];

  const { timeline, isAnimating } = useWaveAnimation(layers, true);

  return (
    <div>
      <p>Animation Status: {isAnimating ? 'Active' : 'Paused'}</p>
      <p>Timeline: {timeline ? 'Created' : 'Not created'}</p>
      
      <svg width="100%" height="400">
        <path
          data-wave-layer="wave-layer-1"
          d="M 0 200 Q 125 150, 250 200 T 500 200 T 750 200 T 1000 200 L 1000 400 L 0 400 Z"
          fill="#f3ecfe"
          opacity={0.15}
        />
        <path
          data-wave-layer="wave-layer-2"
          d="M 0 220 Q 125 170, 250 220 T 500 220 T 750 220 T 1000 220 L 1000 400 L 0 400 Z"
          fill="#e5d7fb"
          opacity={0.20}
        />
      </svg>
    </div>
  );
}

/**
 * Example 2: Integration with responsive configuration
 * 
 * This example shows how to combine useWaveAnimation with
 * useResponsiveWaveConfig for automatic mobile/desktop optimization.
 */
export function ResponsiveWaveExample() {
  // Get responsive configuration based on viewport
  const waveConfig = useResponsiveWaveConfig();
  
  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  // Create animation with responsive configuration
  const { isAnimating } = useWaveAnimation(
    waveConfig.layers,
    !prefersReducedMotion // Only animate if user doesn't prefer reduced motion
  );

  return (
    <div>
      <h3>Responsive Wave Animation</h3>
      <p>Viewport: {waveConfig.viewport.isMobile ? 'Mobile' : 'Desktop'}</p>
      <p>Layer Count: {waveConfig.geometry.layerCount}</p>
      <p>Base Speed: {waveConfig.timing.baseSpeed}s</p>
      <p>Animation Status: {isAnimating ? 'Active' : 'Paused'}</p>
      <p>Reduced Motion: {prefersReducedMotion ? 'Yes' : 'No'}</p>
      
      <svg width="100%" height="400">
        {waveConfig.layers.map((layer) => (
          <path
            key={layer.id}
            data-wave-layer={layer.id}
            d="M 0 200 Q 125 150, 250 200 T 500 200 T 750 200 T 1000 200 L 1000 400 L 0 400 Z"
            fill={layer.color}
            opacity={layer.opacity}
            style={{ zIndex: layer.zIndex }}
          />
        ))}
      </svg>
    </div>
  );
}

/**
 * Example 3: Controlled animation (enable/disable)
 * 
 * This example demonstrates how to control animation state
 * dynamically based on user interaction.
 */
export function ControlledWaveExample() {
  const [enabled, setEnabled] = useState(true);
  
  const layers: WaveLayerConfig[] = [
    {
      id: 'controlled-layer',
      color: '#d8b4fe',
      opacity: 0.25,
      amplitudeMultiplier: 1.0,
      speedMultiplier: 1.0,
      yOffset: 100,
      zIndex: 1,
    },
  ];

  const { timeline, isAnimating } = useWaveAnimation(layers, enabled);

  return (
    <div>
      <button onClick={() => setEnabled(!enabled)}>
        {enabled ? 'Disable' : 'Enable'} Animation
      </button>
      
      <p>Animation Status: {isAnimating ? 'Active' : 'Paused'}</p>
      <p>Timeline: {timeline ? 'Active' : 'Null'}</p>
      
      <svg width="100%" height="400">
        <path
          data-wave-layer="controlled-layer"
          d="M 0 200 Q 125 150, 250 200 T 500 200 T 750 200 T 1000 200 L 1000 400 L 0 400 Z"
          fill="#d8b4fe"
          opacity={0.25}
        />
      </svg>
    </div>
  );
}

/**
 * Example 4: Multiple speed layers
 * 
 * Demonstrates how different speedMultiplier values create
 * depth through varied animation speeds.
 */
export function MultiSpeedWaveExample() {
  const layers: WaveLayerConfig[] = [
    {
      id: 'slow-layer',
      color: '#f3ecfe',
      opacity: 0.12,
      amplitudeMultiplier: 0.8,
      speedMultiplier: 0.6, // Slower background
      yOffset: 50,
      zIndex: 1,
    },
    {
      id: 'medium-layer',
      color: '#e5d7fb',
      opacity: 0.18,
      amplitudeMultiplier: 1.0,
      speedMultiplier: 1.0, // Base speed
      yOffset: 100,
      zIndex: 2,
    },
    {
      id: 'fast-layer',
      color: '#d8b4fe',
      opacity: 0.25,
      amplitudeMultiplier: 1.2,
      speedMultiplier: 1.4, // Faster foreground
      yOffset: 150,
      zIndex: 3,
    },
  ];

  const { isAnimating } = useWaveAnimation(layers, true);

  return (
    <div>
      <h3>Multi-Speed Wave Layers</h3>
      <p>Animation Status: {isAnimating ? 'Active' : 'Paused'}</p>
      
      <div style={{ position: 'relative', height: 400 }}>
        <svg width="100%" height="100%" style={{ position: 'absolute' }}>
          {layers.map((layer, index) => (
            <path
              key={layer.id}
              data-wave-layer={layer.id}
              d={`M 0 ${200 + index * 20} Q 125 ${150 + index * 20}, 250 ${200 + index * 20} T 500 ${200 + index * 20} L 1000 400 L 0 400 Z`}
              fill={layer.color}
              opacity={layer.opacity}
            />
          ))}
        </svg>
        
        <div style={{ position: 'relative', zIndex: 10, padding: 20 }}>
          <div>Slow Layer: 0.6x speed (33.3s per cycle)</div>
          <div>Medium Layer: 1.0x speed (20s per cycle)</div>
          <div>Fast Layer: 1.4x speed (14.3s per cycle)</div>
        </div>
      </div>
    </div>
  );
}
