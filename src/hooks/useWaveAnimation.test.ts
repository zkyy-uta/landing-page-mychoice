import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useWaveAnimation } from './useWaveAnimation';
import gsap from 'gsap';
import type { WaveLayerConfig } from '@/components/wave/wave.types';

// Mock GSAP
vi.mock('gsap', () => ({
  default: {
    timeline: vi.fn(),
    to: vi.fn(),
  },
}));

describe('useWaveAnimation', () => {
  let mockTimeline: {
    to: ReturnType<typeof vi.fn>;
    kill: ReturnType<typeof vi.fn>;
    pause: ReturnType<typeof vi.fn>;
    play: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    // Reset mocks before each test
    mockTimeline = {
      to: vi.fn().mockReturnThis(),
      kill: vi.fn(),
      pause: vi.fn(),
      play: vi.fn(),
    };

    (gsap.timeline as ReturnType<typeof vi.fn>).mockReturnValue(mockTimeline);

    // Mock DOM elements
    document.querySelector = vi.fn((selector: string) => {
      if (selector.startsWith('[data-wave-layer=')) {
        return document.createElement('div') as HTMLElement;
      }
      return null;
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('creates GSAP timeline when enabled', () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'test-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
    ];

    const { result } = renderHook(() => useWaveAnimation(layers, true));

    expect(gsap.timeline).toHaveBeenCalled();
    expect(result.current.timeline).toBeTruthy();
    expect(result.current.isAnimating).toBe(true);
  });

  it('does not create timeline when disabled', () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'test-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
    ];

    const { result } = renderHook(() => useWaveAnimation(layers, false));

    expect(result.current.timeline).toBeNull();
    expect(result.current.isAnimating).toBe(false);
  });

  it('adds animation for each layer with correct duration', () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'layer-1',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
      {
        id: 'layer-2',
        color: '#e5d7fb',
        opacity: 0.20,
        amplitudeMultiplier: 1.2,
        speedMultiplier: 1.4,
        yOffset: 150,
        zIndex: 2,
      },
    ];

    renderHook(() => useWaveAnimation(layers, true));

    // Should call timeline.to for each layer
    expect(mockTimeline.to).toHaveBeenCalledTimes(2);

    // Check first layer animation config
    expect(mockTimeline.to).toHaveBeenNthCalledWith(
      1,
      expect.any(HTMLElement),
      expect.objectContaining({
        duration: 20, // 20 / 1.0 = 20
        ease: 'none',
        repeat: -1,
      }),
      0
    );

    // Check second layer animation config (faster speed)
    expect(mockTimeline.to).toHaveBeenNthCalledWith(
      2,
      expect.any(HTMLElement),
      expect.objectContaining({
        duration: 20 / 1.4, // ~14.29 seconds
        ease: 'none',
        repeat: -1,
      }),
      0
    );
  });

  it('cleans up timeline on unmount', () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'test-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
    ];

    const { unmount } = renderHook(() => useWaveAnimation(layers, true));

    expect(mockTimeline.kill).not.toHaveBeenCalled();

    unmount();

    expect(mockTimeline.kill).toHaveBeenCalled();
  });

  it('pauses timeline when page visibility changes to hidden', async () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'test-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
    ];

    const { result } = renderHook(() => useWaveAnimation(layers, true));

    expect(result.current.isAnimating).toBe(true);

    // Simulate page becoming hidden
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => true,
    });

    document.dispatchEvent(new Event('visibilitychange'));

    await waitFor(() => {
      expect(mockTimeline.pause).toHaveBeenCalled();
      expect(result.current.isAnimating).toBe(false);
    });
  });

  it('resumes timeline when page visibility changes to visible', async () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'test-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
    ];

    renderHook(() => useWaveAnimation(layers, true));

    // Simulate page becoming hidden first
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => true,
    });
    document.dispatchEvent(new Event('visibilitychange'));

    await waitFor(() => {
      expect(mockTimeline.pause).toHaveBeenCalled();
    });

    // Now simulate page becoming visible again
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => false,
    });
    document.dispatchEvent(new Event('visibilitychange'));

    await waitFor(() => {
      expect(mockTimeline.play).toHaveBeenCalled();
    });
  });

  it('applies different speeds per layer using speedMultiplier', () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'slow-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 0.6, // Slower
        yOffset: 100,
        zIndex: 1,
      },
      {
        id: 'fast-layer',
        color: '#e5d7fb',
        opacity: 0.20,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.4, // Faster
        yOffset: 150,
        zIndex: 2,
      },
    ];

    renderHook(() => useWaveAnimation(layers, true));

    // Verify slow layer has longer duration
    expect(mockTimeline.to).toHaveBeenNthCalledWith(
      1,
      expect.any(HTMLElement),
      expect.objectContaining({
        duration: 20 / 0.6, // ~33.33 seconds (slower)
      }),
      0
    );

    // Verify fast layer has shorter duration
    expect(mockTimeline.to).toHaveBeenNthCalledWith(
      2,
      expect.any(HTMLElement),
      expect.objectContaining({
        duration: 20 / 1.4, // ~14.29 seconds (faster)
      }),
      0
    );
  });

  it('uses modifiers to wrap animation at wavelength boundary', () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'test-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
    ];

    renderHook(() => useWaveAnimation(layers, true));

    // Get the animation config passed to timeline.to
    const animationConfig = (mockTimeline.to as ReturnType<typeof vi.fn>).mock.calls[0][1];

    expect(animationConfig).toHaveProperty('modifiers');
    expect(animationConfig.modifiers).toHaveProperty('x');

    // Test the modifier function wraps correctly
    const modifier = animationConfig.modifiers.x;
    expect(modifier('750')).toBe('250px'); // 750 % 500 = 250
    expect(modifier('1000')).toBe('0px'); // 1000 % 500 = 0
    expect(modifier('250')).toBe('250px'); // 250 % 500 = 250
  });

  it('exposes timelineRef pointing to the created timeline', () => {
    const layers: WaveLayerConfig[] = [
      {
        id: 'test-layer',
        color: '#f3ecfe',
        opacity: 0.15,
        amplitudeMultiplier: 1.0,
        speedMultiplier: 1.0,
        yOffset: 100,
        zIndex: 1,
      },
    ];

    const { result } = renderHook(() => useWaveAnimation(layers, true));

    expect(result.current.timelineRef.current).toBe(mockTimeline);
  });

  it('returns null timeline when layers array is empty', () => {
    const { result } = renderHook(() => useWaveAnimation([], true));

    expect(result.current.timeline).toBeNull();
    expect(result.current.isAnimating).toBe(false);
  });
});
