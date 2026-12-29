import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useResponsiveWaveConfig } from './useResponsiveWaveConfig';

describe('useResponsiveWaveConfig', () => {
  beforeEach(() => {
    // Mock window dimensions
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 768,
    });
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('Mobile Configuration (<768px)', () => {
    it('should return mobile config for viewport width < 768px', () => {
      window.innerWidth = 375;
      window.innerHeight = 667;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.viewport.isMobile).toBe(true);
      expect(result.current.viewport.width).toBe(375);
      expect(result.current.viewport.height).toBe(667);
    });

    it('should configure 2 layers for mobile', () => {
      window.innerWidth = 375;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.geometry.layerCount).toBe(2);
      expect(result.current.layers).toHaveLength(2);
    });

    it('should use amplitude of 40px for mobile', () => {
      window.innerWidth = 375;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.geometry.baseAmplitude).toBe(40);
    });

    it('should use wavelength of 300px for mobile', () => {
      window.innerWidth = 375;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.geometry.baseWavelength).toBe(300);
    });

    it('should use baseSpeed of 25s for mobile', () => {
      window.innerWidth = 375;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.timing.baseSpeed).toBe(25);
    });

    it('should configure mobile-back layer correctly', () => {
      window.innerWidth = 375;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      const backLayer = result.current.layers[0];
      expect(backLayer.id).toBe('mobile-back');
      expect(backLayer.amplitudeMultiplier).toBe(0.8);
      expect(backLayer.speedMultiplier).toBe(0.6);
      expect(backLayer.opacity).toBe(0.15);
      expect(backLayer.yOffset).toBe(100);
      expect(backLayer.zIndex).toBe(1);
    });

    it('should configure mobile-front layer correctly', () => {
      window.innerWidth = 375;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      const frontLayer = result.current.layers[1];
      expect(frontLayer.id).toBe('mobile-front');
      expect(frontLayer.amplitudeMultiplier).toBe(1.0);
      expect(frontLayer.speedMultiplier).toBe(1.0);
      expect(frontLayer.opacity).toBe(0.25);
      expect(frontLayer.yOffset).toBe(150);
      expect(frontLayer.zIndex).toBe(2);
    });
  });

  describe('Desktop Configuration (≥768px)', () => {
    it('should return desktop config for viewport width >= 768px', () => {
      window.innerWidth = 1024;
      window.innerHeight = 768;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.viewport.isMobile).toBe(false);
      expect(result.current.viewport.width).toBe(1024);
      expect(result.current.viewport.height).toBe(768);
    });

    it('should configure 4 layers for desktop', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.geometry.layerCount).toBe(4);
      expect(result.current.layers).toHaveLength(4);
    });

    it('should use amplitude of 60px for desktop', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.geometry.baseAmplitude).toBe(60);
    });

    it('should use wavelength of 500px for desktop', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.geometry.baseWavelength).toBe(500);
    });

    it('should use baseSpeed of 20s for desktop', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.timing.baseSpeed).toBe(20);
    });

    it('should configure all 4 desktop layers with correct IDs', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.layers[0].id).toBe('desktop-back');
      expect(result.current.layers[1].id).toBe('desktop-middle-back');
      expect(result.current.layers[2].id).toBe('desktop-middle-front');
      expect(result.current.layers[3].id).toBe('desktop-accent');
    });

    it('should configure desktop layers with correct z-indexes', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.layers[0].zIndex).toBe(1);
      expect(result.current.layers[1].zIndex).toBe(2);
      expect(result.current.layers[2].zIndex).toBe(3);
      expect(result.current.layers[3].zIndex).toBe(4);
    });
  });

  describe('Window Resize Behavior', () => {
    it('should respond to window resize events', async () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      // Initially desktop
      expect(result.current.geometry.layerCount).toBe(4);
      expect(result.current.viewport.isMobile).toBe(false);

      // Resize to mobile
      window.innerWidth = 375;
      window.dispatchEvent(new Event('resize'));

      // Wait for debounce (300ms) + a bit more for state update
      await new Promise((resolve) => setTimeout(resolve, 400));

      expect(result.current.geometry.layerCount).toBe(2);
      expect(result.current.viewport.isMobile).toBe(true);
    });

    it('should debounce resize events by 300ms', async () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      const initialWidth = result.current.viewport.width;

      // Resize multiple times quickly
      window.innerWidth = 800;
      window.dispatchEvent(new Event('resize'));

      await new Promise((resolve) => setTimeout(resolve, 100));

      window.innerWidth = 600;
      window.dispatchEvent(new Event('resize'));

      await new Promise((resolve) => setTimeout(resolve, 100));

      window.innerWidth = 375;
      window.dispatchEvent(new Event('resize'));

      // Should not update yet (less than 300ms since last resize)
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(result.current.viewport.width).toBe(initialWidth);

      // Wait for full debounce (200ms more = 300ms total since last resize)
      await new Promise((resolve) => setTimeout(resolve, 250));

      expect(result.current.viewport.width).toBe(375);
    });

    it('should update viewport dimensions on resize', async () => {
      window.innerWidth = 1024;
      window.innerHeight = 768;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.viewport.width).toBe(1024);
      expect(result.current.viewport.height).toBe(768);

      // Resize window
      window.innerWidth = 1440;
      window.innerHeight = 900;
      window.dispatchEvent(new Event('resize'));

      // Wait for debounce + state update
      await new Promise((resolve) => setTimeout(resolve, 400));

      expect(result.current.viewport.width).toBe(1440);
      expect(result.current.viewport.height).toBe(900);
    });

    it('should clean up resize listener on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

      const { unmount } = renderHook(() => useResponsiveWaveConfig());

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });
  });

  describe('Complete WaveConfig Object', () => {
    it('should return complete WaveConfig with all required properties', () => {
      const { result } = renderHook(() => useResponsiveWaveConfig());

      // Verify structure
      expect(result.current).toHaveProperty('viewport');
      expect(result.current).toHaveProperty('geometry');
      expect(result.current).toHaveProperty('timing');
      expect(result.current).toHaveProperty('layers');

      // Verify viewport object
      expect(result.current.viewport).toHaveProperty('width');
      expect(result.current.viewport).toHaveProperty('height');
      expect(result.current.viewport).toHaveProperty('isMobile');

      // Verify geometry object
      expect(result.current.geometry).toHaveProperty('baseAmplitude');
      expect(result.current.geometry).toHaveProperty('baseWavelength');
      expect(result.current.geometry).toHaveProperty('layerCount');

      // Verify timing object
      expect(result.current.timing).toHaveProperty('baseSpeed');
      expect(result.current.timing).toHaveProperty('easing');
    });

    it('should use "none" easing for linear continuous motion', () => {
      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.timing.easing).toBe('none');
    });

    it('should include complete layer configurations', () => {
      const { result } = renderHook(() => useResponsiveWaveConfig());

      result.current.layers.forEach((layer) => {
        expect(layer).toHaveProperty('id');
        expect(layer).toHaveProperty('color');
        expect(layer).toHaveProperty('opacity');
        expect(layer).toHaveProperty('amplitudeMultiplier');
        expect(layer).toHaveProperty('speedMultiplier');
        expect(layer).toHaveProperty('yOffset');
        expect(layer).toHaveProperty('zIndex');
      });
    });
  });

  describe('Boundary Cases', () => {
    it('should handle exactly 768px as desktop', () => {
      window.innerWidth = 768;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.viewport.isMobile).toBe(false);
      expect(result.current.geometry.layerCount).toBe(4);
    });

    it('should handle 767px as mobile', () => {
      window.innerWidth = 767;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.viewport.isMobile).toBe(true);
      expect(result.current.geometry.layerCount).toBe(2);
    });

    it('should handle very large viewports', () => {
      window.innerWidth = 3840;
      window.innerHeight = 2160;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.viewport.isMobile).toBe(false);
      expect(result.current.viewport.width).toBe(3840);
      expect(result.current.viewport.height).toBe(2160);
      expect(result.current.geometry.layerCount).toBe(4);
    });

    it('should handle very small viewports', () => {
      window.innerWidth = 320;
      window.innerHeight = 568;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.viewport.isMobile).toBe(true);
      expect(result.current.viewport.width).toBe(320);
      expect(result.current.viewport.height).toBe(568);
      expect(result.current.geometry.layerCount).toBe(2);
    });
  });

  describe('Layer Configuration Details', () => {
    it('should use CSS custom properties for mobile layer colors', () => {
      window.innerWidth = 375;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.layers[0].color).toBe('rgb(var(--c-primary-soft))');
      expect(result.current.layers[1].color).toBe('rgb(var(--c-primary-tint))');
    });

    it('should mix CSS custom properties and hex colors for desktop layers', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      expect(result.current.layers[0].color).toBe('rgb(var(--c-primary-soft))');
      expect(result.current.layers[1].color).toBe('rgb(var(--c-primary-tint))');
      expect(result.current.layers[2].color).toBe('#d8b4fe');
      expect(result.current.layers[3].color).toBe('#fcc5e9');
    });

    it('should have increasing yOffset values for depth', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      const yOffsets = result.current.layers.map((layer) => layer.yOffset);
      
      // Check each offset is greater than or equal to the previous
      for (let i = 1; i < yOffsets.length; i++) {
        expect(yOffsets[i]).toBeGreaterThanOrEqual(yOffsets[i - 1]);
      }
    });

    it('should have varying speed multipliers for layer animation', () => {
      window.innerWidth = 1024;

      const { result } = renderHook(() => useResponsiveWaveConfig());

      const speeds = result.current.layers.map((layer) => layer.speedMultiplier);
      
      // Should have at least 2 different speed values
      const uniqueSpeeds = new Set(speeds);
      expect(uniqueSpeeds.size).toBeGreaterThanOrEqual(2);
    });
  });
});
