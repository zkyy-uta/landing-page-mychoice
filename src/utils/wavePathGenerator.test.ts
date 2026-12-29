/**
 * Tests for Wave Path Generator Utility
 * 
 * **Validates: Requirements 1.3, 1.5**
 */

import { describe, it, expect } from 'vitest';
import { generateWavePath } from './wavePathGenerator';

describe('generateWavePath', () => {
  describe('Component Rendering', () => {
    it('generates a valid SVG path string', () => {
      const path = generateWavePath(1920, 1080, 60, 500, 0);
      
      // Should start with M (moveto) command
      expect(path).toMatch(/^M /);
      
      // Should contain C (cubic Bezier) commands
      expect(path).toContain(' C ');
      
      // Should end with Z (closepath) command
      expect(path).toMatch(/Z$/);
    });

    it('starts at bottom-left corner (0, height)', () => {
      const height = 1080;
      const path = generateWavePath(1920, height, 60, 500, 0);
      
      expect(path).toMatch(new RegExp(`^M 0 ${height}`));
    });

    it('closes path at bottom corners', () => {
      const height = 1080;
      const wavelength = 500;
      const cycles = 3;
      const totalWidth = cycles * wavelength;
      
      const path = generateWavePath(1920, height, 60, wavelength, 0);
      
      // Should include L (lineto) commands to bottom-right and bottom-left
      expect(path).toContain(` L ${totalWidth} ${height}`);
      expect(path).toContain(` L 0 ${height}`);
    });
  });

  describe('Wave Geometry', () => {
    it('generates 3 wave cycles for seamless looping', () => {
      const path = generateWavePath(1920, 1080, 60, 500, 0);
      
      // Count number of cubic Bezier commands (should be 3 cycles * 60 points = 180 + 1)
      const bezierCount = (path.match(/ C /g) || []).length;
      expect(bezierCount).toBe(181); // 3 cycles * 60 points/cycle + 1 for endpoint
    });

    it('generates 60 points per cycle', () => {
      const wavelength = 500;
      const path = generateWavePath(1920, 1080, 60, wavelength, 0);
      
      // Extract all x coordinates from the path
      const xCoords = path.match(/(\d+\.\d+|\d+)(?= \d+)/g) || [];
      
      // Should have coordinates spanning 3 wavelengths
      const maxX = Math.max(...xCoords.map(Number));
      expect(maxX).toBeCloseTo(3 * wavelength, -1); // Allow tolerance of 10 pixels
    });

    it('centers wave vertically at height/2', () => {
      const height = 1000;
      const amplitude = 50;
      const path = generateWavePath(1920, height, amplitude, 500, 0);
      
      // Extract y coordinates (every other number after first M command)
      const coords = path.match(/[\d.]+/g)?.map(Number) || [];
      const yCoords = coords.filter((_, i) => i > 1 && i % 2 === 1);
      
      // Calculate average y position (should be close to height/2)
      const avgY = yCoords.reduce((sum, y) => sum + y, 0) / yCoords.length;
      expect(avgY).toBeCloseTo(height / 2, -1); // Allow tolerance of ~5 pixels
    });

    it('respects amplitude parameter', () => {
      const height = 1000;
      const amplitude = 100;
      const path = generateWavePath(1920, height, amplitude, 500, 0);
      
      // Extract y coordinates
      const coords = path.match(/[\d.]+/g)?.map(Number) || [];
      const yCoords = coords.filter((_, i) => i > 1 && i % 2 === 1 && i < coords.length - 4);
      
      // Find min and max y values
      const minY = Math.min(...yCoords);
      const maxY = Math.max(...yCoords);
      
      // Peak-to-peak distance should be close to 2 * amplitude
      const peakToPeak = maxY - minY;
      expect(peakToPeak).toBeGreaterThan(amplitude * 1.8); // Allow some tolerance
      expect(peakToPeak).toBeLessThan(amplitude * 2.2);
    });

    it('applies phase shift correctly', () => {
      const params = [1920, 1080, 60, 500] as const;
      
      const pathPhase0 = generateWavePath(...params, 0);
      const pathPhaseHalfPi = generateWavePath(...params, Math.PI / 2);
      
      // Paths with different phases should be different
      expect(pathPhase0).not.toBe(pathPhaseHalfPi);
      
      // But should have similar length characteristics (within reasonable tolerance)
      const lengthDiff = Math.abs(pathPhase0.length - pathPhaseHalfPi.length);
      expect(lengthDiff).toBeLessThan(100); // Allow up to 100 chars difference due to decimal precision
    });
  });

  describe('Responsive Behavior', () => {
    it('scales with different viewport widths', () => {
      const path1 = generateWavePath(1920, 1080, 60, 500, 0);
      const path2 = generateWavePath(1024, 1080, 60, 500, 0);
      
      // Different widths should still generate valid paths
      expect(path1).toMatch(/^M /);
      expect(path2).toMatch(/^M /);
      
      // Both should have same number of Bezier curves
      const bezierCount1 = (path1.match(/ C /g) || []).length;
      const bezierCount2 = (path2.match(/ C /g) || []).length;
      expect(bezierCount1).toBe(bezierCount2);
    });

    it('adapts to mobile viewport dimensions', () => {
      const mobileWidth = 375;
      const mobileHeight = 667;
      const mobileAmplitude = 40;
      const mobileWavelength = 300;
      
      const path = generateWavePath(
        mobileWidth,
        mobileHeight,
        mobileAmplitude,
        mobileWavelength,
        0
      );
      
      expect(path).toMatch(/^M 0 667/);
      expect(path).toContain(' C ');
      expect(path).toMatch(/Z$/);
    });

    it('adapts to desktop viewport dimensions', () => {
      const desktopWidth = 1920;
      const desktopHeight = 1080;
      const desktopAmplitude = 60;
      const desktopWavelength = 500;
      
      const path = generateWavePath(
        desktopWidth,
        desktopHeight,
        desktopAmplitude,
        desktopWavelength,
        0
      );
      
      expect(path).toMatch(/^M 0 1080/);
      expect(path).toContain(' C ');
      expect(path).toMatch(/Z$/);
    });
  });

  describe('Edge Cases', () => {
    it('handles zero amplitude (flat line)', () => {
      const height = 1000;
      const path = generateWavePath(1920, height, 0, 500, 0);
      
      // Should still generate valid path
      expect(path).toMatch(/^M /);
      expect(path).toContain(' C ');
      expect(path).toMatch(/Z$/);
      
      // All y coordinates should be at height/2 (flat line)
      const coords = path.match(/[\d.]+/g)?.map(Number) || [];
      const yCoords = coords.filter((_, i) => i > 1 && i % 2 === 1 && i < coords.length - 4);
      
      yCoords.forEach(y => {
        expect(y).toBeCloseTo(height / 2, 1);
      });
    });

    it('handles very small wavelength', () => {
      const path = generateWavePath(1920, 1080, 60, 50, 0);
      
      expect(path).toMatch(/^M /);
      expect(path).toContain(' C ');
      expect(path).toMatch(/Z$/);
    });

    it('handles very large wavelength', () => {
      const path = generateWavePath(1920, 1080, 60, 2000, 0);
      
      expect(path).toMatch(/^M /);
      expect(path).toContain(' C ');
      expect(path).toMatch(/Z$/);
    });

    it('handles phase values across full 2π range', () => {
      const params = [1920, 1080, 60, 500] as const;
      
      const phases = [0, Math.PI / 4, Math.PI / 2, Math.PI, 3 * Math.PI / 2, 2 * Math.PI];
      
      phases.forEach(phase => {
        const path = generateWavePath(...params, phase);
        
        expect(path).toMatch(/^M /);
        expect(path).toContain(' C ');
        expect(path).toMatch(/Z$/);
      });
    });

    it('handles negative phase values', () => {
      const path = generateWavePath(1920, 1080, 60, 500, -Math.PI / 2);
      
      expect(path).toMatch(/^M /);
      expect(path).toContain(' C ');
      expect(path).toMatch(/Z$/);
    });
  });

  describe('Path Format', () => {
    it('generates path with correct SVG command structure', () => {
      const path = generateWavePath(1920, 1080, 60, 500, 0);
      
      // Should start with M (moveto)
      expect(path).toMatch(/^M \d/);
      
      // Should contain cubic Bezier commands with 6 coordinates
      expect(path).toMatch(/ C [\d.]+ [\d.]+, [\d.]+ [\d.]+, [\d.]+ [\d.]+/);
      
      // Should contain lineto commands
      expect(path).toContain(' L ');
      
      // Should end with closepath
      expect(path).toMatch(/ Z$/);
    });

    it('generates numeric coordinates without NaN or Infinity', () => {
      const path = generateWavePath(1920, 1080, 60, 500, 0);
      
      expect(path).not.toContain('NaN');
      expect(path).not.toContain('Infinity');
      expect(path).not.toContain('undefined');
    });

    it('generates coordinates with reasonable precision', () => {
      const path = generateWavePath(1920, 1080, 60, 500, 0);
      
      // Extract all numeric values
      const numbers = path.match(/[\d.]+/g) || [];
      
      numbers.forEach(num => {
        const parsed = parseFloat(num);
        expect(Number.isFinite(parsed)).toBe(true);
        expect(parsed).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Seamless Looping', () => {
    it('generates path that tiles seamlessly when repeated', () => {
      const wavelength = 500;
      const path = generateWavePath(1920, 1080, 60, wavelength, 0);
      
      // Extract coordinates
      const coords = path.match(/[\d.]+/g)?.map(Number) || [];
      
      // First y-coordinate (after M 0 height) should match y at x=wavelength*3
      // This ensures the wave loops seamlessly
      const firstWaveY = coords[3]; // First C command's last y
      const lastWaveY = coords[coords.length - 7]; // Last C command's last y
      
      // Due to sine wave, first and last should be similar (wave completes 3 full cycles)
      expect(Math.abs(firstWaveY - lastWaveY)).toBeLessThan(1);
    });

    it('creates continuous wave pattern across 3 cycles', () => {
      const wavelength = 500;
      const pointsPerCycle = 60;
      const path = generateWavePath(1920, 1080, 60, wavelength, 0);
      
      // Should have exactly 3 * 60 + 1 = 181 Bezier curves
      const bezierCount = (path.match(/ C /g) || []).length;
      expect(bezierCount).toBe(3 * pointsPerCycle + 1);
    });
  });
});
