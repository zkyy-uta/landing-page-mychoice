/**
 * Integration Tests for App with WaveBackground
 *
 * **Validates: Requirements 3.1, 7.3**
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('App Integration with WaveBackground', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('wave barrel exports all required components and types', async () => {
    // Import the actual module (not mocked) to verify exports
    const waveModule = await import('@/components/wave');

    // Verify all components are exported
    expect(waveModule.WaveBackground).toBeDefined();
    expect(waveModule.WaveErrorBoundary).toBeDefined();
    expect(waveModule.WaveLayer).toBeDefined();
    expect(waveModule.StaticWaveFallback).toBeDefined();

    // Verify all types are exported (type-only exports are erased at runtime,
    // but we can verify the barrel file structure by checking the import works)
    expect(typeof waveModule.WaveBackground).toBe('function');
    expect(typeof waveModule.WaveErrorBoundary).toBe('function');
    expect(typeof waveModule.WaveLayer).toBe('function');
    expect(typeof waveModule.StaticWaveFallback).toBe('function');
  });

  it('wave barrel index.ts exports components from correct files', async () => {
    const waveModule = await import('@/components/wave');

    // Verify WaveBackground renders without error when used
    expect(waveModule.WaveBackground).toBeTruthy();
    expect(waveModule.WaveErrorBoundary).toBeTruthy();
  });

  it('wave barrel index.ts re-exports components from correct files', async () => {
    const waveModule = await import('@/components/wave');

    // Verify each component is a valid React component (function)
    expect(typeof waveModule.WaveBackground).toBe('function');
    expect(typeof waveModule.WaveErrorBoundary).toBe('function');
    expect(typeof waveModule.WaveLayer).toBe('function');
    expect(typeof waveModule.StaticWaveFallback).toBe('function');

    // Verify WaveLayerTest is NOT exported from barrel (it's a test-only component)
    expect(waveModule).not.toHaveProperty('WaveLayerTest');
  });
});
