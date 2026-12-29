/**
 * WaveLayer Test Component
 * 
 * Manual testing component to verify WaveLayer renders visible wave paths.
 * This component demonstrates a single WaveLayer with theme colors.
 */

import { useThemeColors } from '@/hooks/useThemeColors';
import { WaveLayer } from './WaveLayer';

export function WaveLayerTest() {
  const { waveColors, isDarkMode } = useThemeColors();

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-pink-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-purple-950 dark:to-slate-900">
      <div className="relative z-10 p-8">
        <div className="max-w-2xl mx-auto bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-lg p-6 shadow-lg">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Wave Layer Test
          </h1>
          <div className="space-y-3 text-slate-700 dark:text-slate-300">
            <p>
              <strong>Theme:</strong> {isDarkMode ? 'Dark Mode' : 'Light Mode'}
            </p>
            <p>
              <strong>Colors Loaded:</strong> {waveColors.length} colors
            </p>
            <div className="flex gap-2">
              {waveColors.map((color, i) => (
                <div
                  key={i}
                  className="w-12 h-12 rounded border-2 border-slate-300 dark:border-slate-600"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <p className="text-sm mt-4">
              Look below for animated wave shapes. Toggle dark mode to see color changes.
            </p>
          </div>
        </div>
      </div>

      {/* Wave SVG Container */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 0 }}
        preserveAspectRatio="none"
        data-wave-background
      >
        {/* Render multiple wave layers with different colors */}
        {waveColors.slice(0, 3).map((color, index) => (
          <WaveLayer
            key={index}
            layerIndex={index}
            color={color}
            opacity={isDarkMode ? 0.3 + index * 0.1 : 0.15 + index * 0.08}
            speedMultiplier={0.6 + index * 0.4}
            amplitudeMultiplier={0.8 + index * 0.2}
            yOffset={50 + index * 50}
          />
        ))}
      </svg>
    </div>
  );
}
