/**
 * Wave Path Generator Utility
 *
 * Generates SVG path strings for wave animations using cubic Bezier curves.
 * This utility creates smooth, seamless wave patterns that can be animated
 * horizontally to create a continuous flowing effect.
 *
 * **Validates: Requirements 1.3, 1.5**
 */

/**
 * Generates an SVG path string for a wave pattern using cubic Bezier curves.
 *
 * The path covers the full viewport width plus one extra cycle, so the wave
 * can move left by one wavelength without exposing a gap on the right edge.
 * Each cycle is divided into 24 points for smooth curves.
 *
 * @param width - Viewport width in pixels
 * @param height - Viewport height in pixels (wave will be centered vertically)
 * @param amplitude - Wave amplitude in pixels
 * @param wavelength - Length of one complete wave cycle in pixels
 * @param phase - Phase shift for wave offset (in radians, 0 to 2π)
 * @returns SVG path string in format: "M x y ... C ... Z"
 */
export function generateWavePath(
  width: number,
  height: number,
  amplitude: number,
  wavelength: number,
  phase: number
): string {
  const pointsPerCycle = 24;
  // Enough cycles to cover the viewport after shifting left by one wavelength.
  const cycles = Math.max(3, Math.ceil(width / wavelength) + 1);
  const totalPoints = cycles * pointsPerCycle;

  // Horizontal distance between points and phase step between points.
  const dx = wavelength / pointsPerCycle;
  const step = (Math.PI * 2) / pointsPerCycle;
  const midY = height / 2;

  const yAt = (i: number) => midY + Math.sin(i * step + phase) * amplitude;
  // Derivative dy/dx of the sine wave, used for smooth Bezier control points.
  const slopeAt = (i: number) =>
    (amplitude * Math.cos(i * step + phase) * step) / dx;

  // Start at the bottom-left corner so the shape can be filled down to the bottom.
  let path = `M 0 ${height}`;
  path += ` L 0 ${yAt(0).toFixed(2)}`;

  // Build each wave segment as a cubic Bezier curve.
  for (let i = 0; i < totalPoints; i++) {
    const x0 = i * dx;
    const x1 = (i + 1) * dx;
    const y0 = yAt(i);
    const y1 = yAt(i + 1);

    const c1x = x0 + dx / 3;
    const c1y = y0 + slopeAt(i) * (dx / 3);
    const c2x = x1 - dx / 3;
    const c2y = y1 - slopeAt(i + 1) * (dx / 3);

    path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }

  // Close the path along the bottom edge to create the filled shape.
  const totalWidth = cycles * wavelength;
  path += ` L ${totalWidth} ${height} L 0 ${height} Z`;

  return path;
}
