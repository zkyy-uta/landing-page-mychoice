# Design Document: Wave Background Animation

## Overview

This design implements an animated wave background effect for the MyChoice website, creating a dynamic, visually engaging layer behind all content. The wave animation uses SVG-based Bezier curves animated with GSAP to maintain consistency with the existing animation system. The implementation leverages the project's existing pastel color palette, glassmorphic UI components, and theme-switching infrastructure.

**Key Design Principles:**
- **Performance-First**: Hardware-accelerated animations targeting 60fps with automatic degradation on lower-end devices
- **Theme-Aware**: Seamless integration with existing light/dark mode system using CSS variables
- **Accessibility-Compliant**: Full support for `prefers-reduced-motion` with graceful fallbacks
- **Non-Intrusive**: Fixed background layer that enhances without interfering with content readability or interactions

**Technical Stack:**
- **React 19.3** with TypeScript for component implementation
- **GSAP 3.15** for animation timing and easing (already integrated)
- **SVG** for wave rendering (chosen over Canvas for better accessibility and simpler DOM integration)
- **Tailwind CSS** for styling integration with existing design system
- **CSS Custom Properties** for theme-aware color management

## Architecture

### Component Structure

```
WaveBackground (Container)
├── WaveCanvas (SVG Container)
│   ├── WaveLayer (Background Wave)
│   ├── WaveLayer (Middle Wave)
│   ├── WaveLayer (Foreground Wave)
│   └── [Optional] WaveLayer (Accent Wave - desktop only)
└── [Static Fallback for reduced-motion]
```

### Layer Architecture

The animation consists of multiple SVG `<path>` elements layered with different opacities, speeds, and vertical offsets to create depth:

| Layer | Z-Index | Opacity (Light) | Opacity (Dark) | Speed Multiplier | Amplitude |
|-------|---------|-----------------|----------------|------------------|-----------|
| Background | 1 | 0.10-0.15 | 0.15-0.20 | 0.6x | 0.8x |
| Middle | 2 | 0.15-0.20 | 0.20-0.30 | 1.0x (base) | 1.0x (base) |
| Foreground | 3 | 0.20-0.30 | 0.30-0.40 | 1.4x | 1.2x |
| Accent (desktop) | 4 | 0.08-0.12 | 0.12-0.18 | 0.8x | 0.6x |

### Rendering Strategy

**SVG Approach (Selected)**
- **Pros**: DOM-based for better accessibility, simpler integration with existing React structure, CSS-based styling with theme variables, better browser compatibility
- **Cons**: Slightly higher DOM overhead (mitigated by using single SVG container with multiple paths)

**Canvas Approach (Rejected)**
- **Pros**: Better performance for very complex animations
- **Cons**: Harder to integrate with theme system, requires manual accessibility implementation, adds complexity without sufficient benefit for this use case

### Integration Points

1. **App.tsx**: Mount `WaveBackground` component at root level, before router content
2. **Theme System**: Read CSS custom properties (`--c-primary-soft`, `--c-primary-tint`, etc.) for wave colors
3. **GSAP**: Reuse existing GSAP instance and configuration from `usePageMotion` hook
4. **Responsive System**: React to Tailwind breakpoints (768px mobile/desktop threshold)

## Components and Interfaces

### WaveBackground Component

**Purpose**: Root container component that manages wave animation lifecycle, theme detection, and responsive behavior.

**Props Interface**:
```typescript
interface WaveBackgroundProps {
  /** Enable/disable animation (default: true) */
  enabled?: boolean;
  /** Override number of wave layers (default: auto based on viewport) */
  layerCount?: number;
  /** Animation speed multiplier (default: 1.0) */
  speedMultiplier?: number;
  /** Maximum amplitude in pixels (default: auto based on viewport) */
  maxAmplitude?: number;
}
```

**Responsibilities**:
- Detect `prefers-reduced-motion` and render static fallback when enabled
- Monitor theme changes (light/dark mode) and update wave colors
- Handle window resize events and adjust wave parameters
- Manage GSAP timeline lifecycle (create on mount, cleanup on unmount)
- Automatically reduce layer count on mobile viewports (<768px)

**State Management**:
```typescript
interface WaveState {
  isDarkMode: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  layerCount: number;
}
```

### WaveLayer Component

**Purpose**: Individual wave path renderer that generates SVG path data and applies GSAP animations.

**Props Interface**:
```typescript
interface WaveLayerProps {
  /** Layer index for stacking (0 = back, higher = front) */
  layerIndex: number;
  /** Base color from theme (CSS variable reference) */
  color: string;
  /** Opacity value (0-1) */
  opacity: number;
  /** Animation speed multiplier relative to base speed */
  speedMultiplier: number;
  /** Wave amplitude multiplier relative to base amplitude */
  amplitudeMultiplier: number;
  /** Vertical offset in pixels */
  yOffset: number;
  /** Reference to GSAP timeline for coordinated animations */
  timeline: gsap.core.Timeline;
}
```

**Responsibilities**:
- Generate smooth wave path using cubic Bezier curves
- Create repeating wave pattern that tiles seamlessly
- Register GSAP animation for horizontal translation (wave movement)
- Apply color and opacity from theme system
- Update path when viewport dimensions change

**Wave Path Generation Algorithm**:
```typescript
function generateWavePath(
  width: number,
  height: number,
  amplitude: number,
  wavelength: number,
  phase: number
): string {
  // Create 3 wave cycles to ensure seamless looping
  const cycles = 3;
  const points = 60; // Per cycle
  
  // Start from left edge, below viewport
  let path = `M 0 ${height}`;
  
  // Generate smooth wave using cubic Bezier curves
  for (let i = 0; i <= cycles * points; i++) {
    const x = (i / points) * wavelength;
    const y = height / 2 + Math.sin((i / points) * Math.PI * 2 + phase) * amplitude;
    
    // Calculate control points for smooth curve
    const cpX1 = x - wavelength / (points * 3);
    const cpY1 = y;
    const cpX2 = x + wavelength / (points * 3);
    const cpY2 = y;
    
    path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x} ${y}`;
  }
  
  // Close path at bottom corners for fill
  path += ` L ${cycles * wavelength} ${height} L 0 ${height} Z`;
  
  return path;
}
```

### useWaveAnimation Hook

**Purpose**: Custom hook that encapsulates GSAP animation logic and provides cleanup.

**Interface**:
```typescript
function useWaveAnimation(
  layers: WaveLayerConfig[],
  enabled: boolean
): {
  timeline: gsap.core.Timeline | null;
  isAnimating: boolean;
}

interface WaveLayerConfig {
  id: string;
  speed: number;
  direction: 'left' | 'right';
}
```

**Implementation Details**:
- Creates single GSAP timeline for all wave layers
- Uses `gsap.to()` with infinite repeat for continuous motion
- Applies different durations per layer for speed variation
- Pauses timeline when tab/window is not visible (Page Visibility API)
- Cleans up timeline on component unmount

**Animation Pattern**:
```typescript
// Each layer translates horizontally to create wave motion
timeline.to(layerRef.current, {
  x: wavelength, // Move one full wavelength
  duration: baseSpeed / speedMultiplier,
  ease: 'none', // Linear motion for continuous flow
  repeat: -1, // Infinite loop
  modifiers: {
    x: (x) => `${parseFloat(x) % wavelength}px` // Wrap at wavelength boundary
  }
});
```

### useThemeColors Hook

**Purpose**: Extracts wave colors from CSS custom properties and updates on theme change.

**Interface**:
```typescript
function useThemeColors(): {
  waveColors: string[];
  isDarkMode: boolean;
}
```

**Color Extraction Logic**:
```typescript
// Light mode: Pastel purple, lavender, soft pink
const lightModeColors = [
  'rgb(var(--c-primary-soft))', // #f3ecfe → rgba(243, 236, 254)
  'rgb(var(--c-primary-tint))', // #e5d7fb → rgba(229, 215, 251)
  '#d8b4fe', // Tailwind brand-300
  '#fcc5e9', // Soft pink accent
];

// Dark mode: Indigo, violet, deep purple
const darkModeColors = [
  'rgb(var(--c-primary-tint))', // Adjusted for dark
  '#8b5cf6', // Tailwind brand-500
  '#6d34d9', // Deep violet
  '#5b21b6', // Dark purple accent
];
```

**Theme Detection**:
- Monitor `html.dark` class using MutationObserver
- Listen to system preference changes via `matchMedia('(prefers-color-scheme: dark)')`
- Trigger re-render when theme changes to update wave colors

## Data Models

### WaveConfig Type

**Purpose**: Configuration object for wave animation parameters.

```typescript
interface WaveConfig {
  /** Viewport-aware configuration */
  viewport: {
    width: number;
    height: number;
    isMobile: boolean;
  };
  
  /** Wave geometry */
  geometry: {
    baseAmplitude: number; // Pixels
    baseWavelength: number; // Pixels
    layerCount: number; // 2-4 based on device
  };
  
  /** Animation timing */
  timing: {
    baseSpeed: number; // Seconds for one cycle
    easing: string; // GSAP easing function
  };
  
  /** Layer-specific configs */
  layers: WaveLayerConfig[];
}

interface WaveLayerConfig {
  id: string;
  color: string; // CSS color value
  opacity: number; // 0-1
  amplitudeMultiplier: number; // Relative to base
  speedMultiplier: number; // Relative to base
  yOffset: number; // Pixels
  zIndex: number; // Stacking order
}
```

### Responsive Configuration

**Mobile Configuration** (<768px):
```typescript
const mobileConfig: WaveConfig = {
  geometry: {
    baseAmplitude: 40, // Smaller amplitude
    baseWavelength: 300, // Shorter wavelength
    layerCount: 2, // Only 2 layers
  },
  timing: {
    baseSpeed: 25, // Seconds (slower for performance)
  },
  layers: [
    {
      id: 'mobile-back',
      amplitudeMultiplier: 0.8,
      speedMultiplier: 0.6,
      opacity: 0.15, // Light mode
      yOffset: 100,
      zIndex: 1,
    },
    {
      id: 'mobile-front',
      amplitudeMultiplier: 1.0,
      speedMultiplier: 1.0,
      opacity: 0.25,
      yOffset: 150,
      zIndex: 2,
    },
  ],
};
```

**Desktop Configuration** (≥768px):
```typescript
const desktopConfig: WaveConfig = {
  geometry: {
    baseAmplitude: 60, // Larger amplitude
    baseWavelength: 500, // Longer wavelength
    layerCount: 4, // Full 4 layers
  },
  timing: {
    baseSpeed: 20, // Seconds (faster)
  },
  layers: [
    {
      id: 'desktop-back',
      amplitudeMultiplier: 0.8,
      speedMultiplier: 0.6,
      opacity: 0.12,
      yOffset: 50,
      zIndex: 1,
    },
    {
      id: 'desktop-middle-back',
      amplitudeMultiplier: 1.0,
      speedMultiplier: 1.0,
      opacity: 0.18,
      yOffset: 100,
      zIndex: 2,
    },
    {
      id: 'desktop-middle-front',
      amplitudeMultiplier: 1.2,
      speedMultiplier: 1.4,
      opacity: 0.25,
      yOffset: 150,
      zIndex: 3,
    },
    {
      id: 'desktop-accent',
      amplitudeMultiplier: 0.6,
      speedMultiplier: 0.8,
      opacity: 0.10,
      yOffset: 200,
      zIndex: 4,
    },
  ],
};
```

## Error Handling

### Error Boundaries

**Component-Level Error Boundary**:
```typescript
class WaveBackgroundErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('WaveBackground error:', error, errorInfo);
    // Log to error tracking service if available
  }

  render() {
    if (this.state.hasError) {
      // Render nothing - fall back to static background
      return null;
    }
    return this.props.children;
  }
}
```

### Graceful Degradation Strategy

**Level 1 - Full Feature** (Default):
- 4 layers on desktop, 2 on mobile
- Full GSAP animations with hardware acceleration
- Dynamic theme-aware colors

**Level 2 - Reduced Complexity** (Low-end devices):
- Reduce to 2 layers on all devices
- Increase animation duration (slower = less CPU)
- Disable accent layer

**Level 3 - Static Fallback** (`prefers-reduced-motion`):
- Render static wave shapes without animation
- Use simplified gradient instead of multiple layers
- Maintain theme-aware colors

**Level 4 - No Wave** (Critical failure):
- Component renders nothing
- Existing background gradient remains visible
- No user-visible error (silent failure)

### Error Scenarios

| Scenario | Detection | Handling |
|----------|-----------|----------|
| GSAP not loaded | Check `window.gsap` on mount | Log warning, render static fallback |
| SVG not supported | Feature detection: `document.createElementNS` | Render CSS gradient fallback |
| Performance too low | Monitor frame rate with `requestAnimationFrame` | Auto-reduce to Level 2 config |
| Theme detection fails | CSS variable returns empty | Use hardcoded fallback colors |
| Resize storm | Debounce resize handler (300ms) | Prevent timeline thrashing |
| Memory leak | Timeline not cleaned up | Use `useEffect` cleanup function |

### Performance Monitoring

```typescript
function usePerformanceMonitor(timeline: gsap.core.Timeline | null) {
  useEffect(() => {
    if (!timeline) return;
    
    let frameCount = 0;
    let lastTime = performance.now();
    let rafId: number;
    
    function checkFrameRate() {
      frameCount++;
      const currentTime = performance.now();
      
      // Check FPS every second
      if (currentTime - lastTime >= 1000) {
        const fps = frameCount;
        frameCount = 0;
        lastTime = currentTime;
        
        // If FPS drops below 45, reduce complexity
        if (fps < 45) {
          console.warn('Low FPS detected:', fps);
          // Dispatch event to reduce animation complexity
          window.dispatchEvent(new CustomEvent('wave:reduce-complexity'));
        }
      }
      
      rafId = requestAnimationFrame(checkFrameRate);
    }
    
    rafId = requestAnimationFrame(checkFrameRate);
    
    return () => cancelAnimationFrame(rafId);
  }, [timeline]);
}
```

## Testing Strategy

### Unit Testing (Vitest + React Testing Library)

**Test Coverage Areas**:

1. **Component Rendering**
   - WaveBackground renders without crashing
   - Correct number of wave layers based on viewport size
   - Props are correctly passed to WaveLayer components
   - Error boundary catches and handles rendering errors

2. **Theme Integration**
   - useThemeColors returns correct colors for light mode
   - useThemeColors returns correct colors for dark mode
   - Theme changes trigger color updates
   - Falls back to default colors when CSS variables unavailable

3. **Responsive Behavior**
   - Mobile viewport (<768px) renders 2 layers
   - Desktop viewport (≥768px) renders 4 layers
   - Window resize triggers re-configuration within 300ms
   - Configuration values adjust correctly per viewport size

4. **Accessibility**
   - prefers-reduced-motion: reduce renders static fallback
   - prefers-reduced-motion: no-preference enables animation
   - Static fallback maintains theme-aware styling
   - No animation classes applied when motion is reduced

5. **Hook Behavior**
   - useWaveAnimation creates GSAP timeline with correct config
   - useWaveAnimation pauses timeline when page hidden
   - useWaveAnimation cleans up timeline on unmount
   - useThemeColors detects theme changes via MutationObserver

**Example Test Cases**:

```typescript
describe('WaveBackground', () => {
  it('renders correct number of layers for desktop', () => {
    window.innerWidth = 1024;
    const { container } = render(<WaveBackground />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(4);
  });

  it('renders correct number of layers for mobile', () => {
    window.innerWidth = 375;
    const { container } = render(<WaveBackground />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(2);
  });

  it('renders static fallback when prefers-reduced-motion is enabled', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    
    const { container } = render(<WaveBackground />);
    expect(container.querySelector('[data-static-wave]')).toBeInTheDocument();
    expect(container.querySelector('[data-animated-wave]')).not.toBeInTheDocument();
  });

  it('updates colors when theme changes', async () => {
    const { container } = render(<WaveBackground />);
    
    // Initially light mode
    const initialColor = container.querySelector('path')?.getAttribute('fill');
    
    // Switch to dark mode
    document.documentElement.classList.add('dark');
    
    await waitFor(() => {
      const updatedColor = container.querySelector('path')?.getAttribute('fill');
      expect(updatedColor).not.toBe(initialColor);
    });
  });
});

describe('useWaveAnimation', () => {
  it('creates GSAP timeline with correct duration', () => {
    const mockTimeline = { to: vi.fn(), kill: vi.fn() };
    vi.spyOn(gsap, 'timeline').mockReturnValue(mockTimeline as any);
    
    const { result } = renderHook(() =>
      useWaveAnimation(
        [{ id: 'test', speed: 20, direction: 'left' }],
        true
      )
    );
    
    expect(gsap.timeline).toHaveBeenCalled();
    expect(mockTimeline.to).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        duration: 20,
        repeat: -1,
        ease: 'none',
      })
    );
  });

  it('cleans up timeline on unmount', () => {
    const mockTimeline = { kill: vi.fn() };
    vi.spyOn(gsap, 'timeline').mockReturnValue(mockTimeline as any);
    
    const { unmount } = renderHook(() =>
      useWaveAnimation([{ id: 'test', speed: 20, direction: 'left' }], true)
    );
    
    unmount();
    expect(mockTimeline.kill).toHaveBeenCalled();
  });
});
```

### Integration Testing (Playwright)

**Test Scenarios**:

1. **Visual Regression**
   - Capture screenshot of wave animation in light mode
   - Capture screenshot of wave animation in dark mode
   - Compare against baseline images
   - Verify wave colors match theme palette

2. **Performance Validation**
   - Measure FPS during wave animation (target: ≥45fps)
   - Measure CPU usage (target: <5% on reference hardware)
   - Verify animation continues smoothly during scrolling
   - Check memory usage remains stable over 30 seconds

3. **Cross-Browser Compatibility**
   - Test on Chrome (last 2 versions)
   - Test on Firefox (last 2 versions)
   - Test on Safari (last 2 versions)
   - Test on Edge (last 2 versions)
   - Verify consistent behavior across all browsers

4. **Responsive Behavior**
   - Test on mobile viewport (375px)
   - Test on tablet viewport (768px)
   - Test on desktop viewport (1440px)
   - Verify layer count adjusts correctly
   - Test window resize behavior

5. **Interaction Non-Interference**
   - Click on buttons overlaying wave background
   - Verify buttons receive click events correctly
   - Test form input focus over wave background
   - Verify no pointer-event interference
   - Test link navigation over animated background

**Example E2E Test**:

```typescript
test.describe('Wave Background Animation', () => {
  test('displays correctly on desktop', async ({ page }) => {
    await page.goto('/');
    await page.setViewportSize({ width: 1440, height: 900 });
    
    // Wait for animation to initialize
    await page.waitForTimeout(1000);
    
    // Verify SVG container exists
    const svg = page.locator('svg[data-wave-background]');
    await expect(svg).toBeVisible();
    
    // Verify 4 layers on desktop
    const paths = page.locator('svg[data-wave-background] path');
    await expect(paths).toHaveCount(4);
    
    // Visual regression check
    await expect(page).toHaveScreenshot('wave-desktop-light.png', {
      maxDiffPixels: 100,
    });
  });

  test('respects prefers-reduced-motion', async ({ page, context }) => {
    await context.addInitScript(() => {
      Object.defineProperty(window, 'matchMedia', {
        value: (query: string) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          addEventListener: () => {},
          removeEventListener: () => {},
        }),
      });
    });
    
    await page.goto('/');
    
    // Should render static fallback
    const staticWave = page.locator('[data-static-wave]');
    await expect(staticWave).toBeVisible();
    
    // Should NOT render animated wave
    const animatedWave = page.locator('[data-animated-wave]');
    await expect(animatedWave).not.toBeVisible();
  });

  test('maintains performance during animation', async ({ page }) => {
    await page.goto('/');
    
    // Start performance monitoring
    await page.evaluate(() => {
      (window as any).performanceData = { frames: 0, startTime: performance.now() };
      
      function countFrames() {
        (window as any).performanceData.frames++;
        requestAnimationFrame(countFrames);
      }
      requestAnimationFrame(countFrames);
    });
    
    // Let animation run for 2 seconds
    await page.waitForTimeout(2000);
    
    // Check FPS
    const fps = await page.evaluate(() => {
      const data = (window as any).performanceData;
      const duration = (performance.now() - data.startTime) / 1000;
      return data.frames / duration;
    });
    
    expect(fps).toBeGreaterThan(45);
  });

  test('does not interfere with button clicks', async ({ page }) => {
    await page.goto('/');
    
    // Find a button that overlays the wave background
    const signupButton = page.getByRole('button', { name: /sign up/i });
    
    // Click should work normally
    await signupButton.click();
    
    // Verify navigation or action occurred
    await expect(page).toHaveURL(/.*explore/);
  });
});
```

### Manual Testing Checklist

- [ ] Wave animation visible in light mode with pastel colors
- [ ] Wave animation visible in dark mode with deeper colors
- [ ] Theme toggle updates wave colors within 300ms
- [ ] No visible stuttering or frame drops during normal scrolling
- [ ] Wave stays behind all content (z-index correct)
- [ ] Text remains readable over wave animation (contrast check)
- [ ] Buttons and links clickable over wave background
- [ ] Form inputs focusable over wave background
- [ ] Animation pauses when tab is hidden
- [ ] Animation resumes when tab is visible again
- [ ] Mobile shows 2 layers
- [ ] Desktop shows 4 layers
- [ ] Window resize updates configuration smoothly
- [ ] prefers-reduced-motion shows static fallback
- [ ] No console errors or warnings
- [ ] Performance <5% CPU on target hardware
- [ ] Memory usage stable over 60 seconds
- [ ] Works on Chrome, Firefox, Safari, Edge

### Performance Testing

**Hardware Baselines**:
- **High-end**: 2021 MacBook Pro M1 Pro or equivalent
- **Mid-range**: 2021 MacBook Air M1 or equivalent (reference hardware)
- **Low-end**: 2019 Intel MacBook Air or equivalent

**Performance Targets**:
| Metric | Target | Measurement Method |
|--------|--------|--------------------|
| FPS | ≥45fps on mid-range, ≥60fps on high-end | Chrome DevTools Performance tab |
| CPU Usage | <5% on mid-range | Activity Monitor / Task Manager |
| Memory | Stable over 60s, <10MB delta | Chrome DevTools Memory profiler |
| Initial Load | Animation starts within 500ms | Performance.timing API |
| Paint Time | <16ms per frame | Chrome DevTools Frame Rendering Stats |

**Test Procedure**:
1. Open Chrome DevTools Performance tab
2. Start recording
3. Navigate to homepage
4. Wait for 10 seconds
5. Scroll page up and down
6. Stop recording after 30 seconds total
7. Analyze:
   - Frame rate (should be consistently ≥45fps)
   - CPU usage (should average <5%)
   - Memory allocations (should not increase continuously)
   - Paint times (should be <16ms)

## Implementation Notes

### File Structure

```
src/
├── components/
│   └── wave/
│       ├── WaveBackground.tsx       # Main container component
│       ├── WaveLayer.tsx            # Individual wave path renderer
│       ├── StaticWaveFallback.tsx   # Reduced-motion fallback
│       ├── WaveErrorBoundary.tsx    # Error boundary wrapper
│       └── wave.types.ts            # TypeScript interfaces
├── hooks/
│   ├── useWaveAnimation.ts          # GSAP animation logic
│   ├── useThemeColors.ts            # Theme-aware color extraction
│   ├── useResponsiveWaveConfig.ts   # Viewport-based configuration
│   └── usePerformanceMonitor.ts     # FPS/CPU monitoring
├── utils/
│   └── wavePathGenerator.ts         # SVG path generation utility
└── __tests__/
    └── wave/
        ├── WaveBackground.test.tsx
        ├── WaveLayer.test.tsx
        ├── useWaveAnimation.test.ts
        └── useThemeColors.test.ts
```

### Integration with App.tsx

```typescript
// src/App.tsx
import { WaveBackground } from '@/components/wave/WaveBackground'
import { WaveErrorBoundary } from '@/components/wave/WaveErrorBoundary'

function App() {
  return (
    <BrowserRouter>
      {/* Wave background sits behind all content */}
      <WaveErrorBoundary>
        <WaveBackground />
      </WaveErrorBoundary>
      
      <ScrollToTop />
      <RouteMotion />
      <Routes>
        {/* ... existing routes ... */}
      </Routes>
      <SupportWidget />
    </BrowserRouter>
  )
}
```

### CSS Integration

**Add to src/index.css**:
```css
/* Wave background container */
.wave-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0; /* Behind all content */
  pointer-events: none; /* Allow clicks to pass through */
  overflow: hidden;
}

/* Ensure content stays above wave */
#root > * {
  position: relative;
  z-index: 1;
}

/* Static wave fallback for reduced-motion */
.wave-static {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 40%;
  background: linear-gradient(
    to top,
    rgb(var(--c-primary-soft) / 0.15),
    transparent
  );
}

html.dark .wave-static {
  background: linear-gradient(
    to top,
    rgb(var(--c-primary-soft) / 0.25),
    transparent
  );
}

/* Optimize SVG rendering */
.wave-background svg {
  will-change: transform;
  transform: translateZ(0); /* Force GPU acceleration */
}

.wave-background path {
  will-change: transform;
}
```

### GSAP Configuration

**Reuse existing GSAP setup from usePageMotion**:
```typescript
import gsap from 'gsap';

// Use same easing as existing animations
const WAVE_EASE = 'none'; // Linear for continuous motion
const WAVE_BASE_DURATION = 20; // Seconds for one full cycle

// Configure GSAP for optimal performance
gsap.config({
  force3D: true, // Force hardware acceleration
  nullTargetWarn: false,
});
```

### Theme Color Mapping

**Light Mode Colors**:
- Layer 1 (Back): `rgb(var(--c-primary-soft))` → #f3ecfe with 12% opacity
- Layer 2 (Middle): `rgb(var(--c-primary-tint))` → #e5d7fb with 18% opacity
- Layer 3 (Front): `#d8b4fe` (brand-300) with 25% opacity
- Layer 4 (Accent): `#fcc5e9` (soft pink) with 10% opacity

**Dark Mode Colors**:
- Layer 1 (Back): `rgb(var(--c-primary-soft))` → adjusted with 18% opacity
- Layer 2 (Middle): `rgb(var(--c-primary-tint))` → adjusted with 25% opacity
- Layer 3 (Front): `#8b5cf6` (brand-500) with 35% opacity
- Layer 4 (Accent): `#6d34d9` (deep violet) with 15% opacity

### Performance Optimizations

1. **Hardware Acceleration**
   - Use CSS `transform` instead of `left/top` for position changes
   - Apply `will-change: transform` to animated elements
   - Use `translateZ(0)` to force GPU compositing

2. **Render Optimization**
   - Single SVG container with multiple `<path>` elements (not multiple SVGs)
   - Use `requestAnimationFrame` for manual updates (if needed)
   - Debounce resize handler (300ms) to prevent excessive recalculations

3. **Memory Management**
   - Clean up GSAP timelines in `useEffect` cleanup
   - Remove event listeners on unmount
   - Use weak references where possible

4. **Conditional Rendering**
   - Skip wave rendering on admin pages
   - Automatically reduce complexity when FPS drops below 45
   - Pause animation when tab is hidden (Page Visibility API)

5. **Path Generation**
   - Pre-calculate wave paths on mount
   - Only recalculate on resize (debounced)
   - Use efficient Bezier curve algorithm

### Browser Compatibility Notes

**Target Browsers**:
- Chrome 90+ ✓
- Firefox 88+ ✓
- Safari 14+ ✓
- Edge 90+ ✓

**Feature Detection**:
```typescript
function supportsWaveBackground(): boolean {
  // Check for SVG support
  if (!document.createElementNS) return false;
  
  // Check for CSS custom properties
  if (!CSS.supports('color', 'var(--test)')) return false;
  
  // Check for GSAP
  if (typeof gsap === 'undefined') return false;
  
  return true;
}
```

**Polyfills** (if needed):
- None required for target browsers
- CSS.supports is available in all target browsers
- GSAP handles cross-browser animation differences

### Accessibility Considerations

1. **Motion Preference**
   - Always check `prefers-reduced-motion` before animating
   - Provide static visual alternative when motion is disabled
   - Use `matchMedia` to listen for preference changes

2. **Screen Readers**
   - Add `aria-hidden="true"` to wave container (decorative)
   - Ensure wave does not interfere with screen reader navigation
   - No interactive elements within wave component

3. **Contrast Maintenance**
   - Keep wave opacity low enough that text contrast remains WCAG AA compliant
   - Test contrast ratios with wave background active
   - Adjust opacity values if contrast issues arise

4. **Keyboard Navigation**
   - Wave background has `pointer-events: none` (non-interactive)
   - Focus indicators remain visible over wave animation
   - Tab order unaffected by wave presence

### Development Workflow

**Phase 1: Core Implementation**
1. Create component structure and TypeScript interfaces
2. Implement wave path generation utility
3. Build WaveLayer component with static rendering
4. Test SVG generation and theme color integration

**Phase 2: Animation**
1. Implement useWaveAnimation hook with GSAP
2. Add multi-layer animation with speed variations
3. Test animation performance and optimize
4. Implement pause/resume on visibility change

**Phase 3: Responsive & Themes**
1. Implement useResponsiveWaveConfig hook
2. Add mobile/desktop layer count logic
3. Implement useThemeColors hook with theme detection
4. Test theme switching and responsive behavior

**Phase 4: Accessibility & Fallbacks**
1. Implement StaticWaveFallback component
2. Add prefers-reduced-motion detection
3. Implement WaveErrorBoundary
4. Add performance monitoring and auto-degradation

**Phase 5: Integration & Testing**
1. Integrate WaveBackground into App.tsx
2. Write unit tests for all components and hooks
3. Write integration tests (Playwright)
4. Performance testing and optimization
5. Cross-browser compatibility testing

### Future Enhancements (Out of Scope)

- Interactive waves that respond to mouse movement
- Customizable wave presets (calm, energetic, minimal)
- Wave particle effects or additional visual elements
- Synchronized wave animation with scroll position
- User preference to disable wave background (settings panel)
