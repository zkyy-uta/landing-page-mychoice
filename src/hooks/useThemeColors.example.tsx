/**
 * Example usage of useThemeColors hook
 * This file demonstrates how to use the hook in a component
 */

import { useThemeColors } from './useThemeColors'

export function WaveBackgroundExample() {
  const { waveColors, isDarkMode } = useThemeColors()

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">Theme Colors Example</h2>
      
      <div className="mb-4">
        <p className="text-sm font-medium mb-2">
          Current Mode: <span className="font-bold">{isDarkMode ? 'Dark' : 'Light'}</span>
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Wave Colors:</p>
        {waveColors.map((color, index) => (
          <div key={color} className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-lg border-2 border-gray-300"
              style={{ backgroundColor: color }}
            />
            <div>
              <p className="font-mono text-sm">{color}</p>
              <p className="text-xs text-gray-500">Layer {index + 1}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Toggle the theme using your app's theme switcher to see the colors update in real-time.
        </p>
      </div>
    </div>
  )
}

/**
 * Example: Using colors with opacity for wave layers
 */
export function WaveLayerExample() {
  const { waveColors, isDarkMode } = useThemeColors()

  // Define opacity values for different layers (from design doc)
  const opacities = isDarkMode
    ? [0.15, 0.25, 0.35] // Dark mode opacities
    : [0.12, 0.18, 0.25] // Light mode opacities

  return (
    <div className="relative w-full h-64 overflow-hidden rounded-lg">
      {waveColors.map((color, index) => (
        <div
          key={index}
          className="absolute inset-0"
          style={{
            backgroundColor: color,
            opacity: opacities[index] || 0.2,
            zIndex: index,
          }}
        >
          <p className="absolute top-2 left-2 text-xs text-white bg-black/50 px-2 py-1 rounded">
            Layer {index + 1} - {color} @ {((opacities[index] || 0.2) * 100).toFixed(0)}%
          </p>
        </div>
      ))}
    </div>
  )
}
