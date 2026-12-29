# Implementation Plan: Wave Background Animation

## Overview

This implementation plan converts the wave background animation design into a series of coding tasks. The feature adds an animated SVG wave background to the MyChoice website using GSAP for animations, React for component structure, and TypeScript for type safety. The implementation follows a phased approach: core structure → animation → responsive/theme integration → accessibility → testing and integration.

## Tasks

- [x] 1. Set up component structure and TypeScript interfaces
  - Create `src/components/wave/` directory
  - Create `src/components/wave/wave.types.ts` with all TypeScript interfaces
  - Define `WaveBackgroundProps`, `WaveLayerProps`, `WaveConfig`, `WaveLayerConfig`, `WaveState` interfaces
  - Create barrel export `src/components/wave/index.ts`
  - _Requirements: 7.6, 8.5_

- [x] 2. Implement wave path generation utility
  - [x] 2.1 Create `src/utils/wavePathGenerator.ts`
    - Implement `generateWavePath()` function using cubic Bezier curves
    - Function should accept width, height, amplitude, wavelength, and phase parameters
    - Generate 3 wave cycles for seamless looping with 60 points per cycle
    - Return SVG path string in correct format for `<path>` element
    - _Requirements: 1.3, 1.5_

  - [ ]* 2.2 Write unit tests for wave path generator
    - Test that generated path string starts with `M` command
    - Test that path includes cubic Bezier curve (`C`) commands
    - Test that path closes with `Z` command
    - Test path generation with different amplitude and wavelength values
    - _Requirements: 1.3_

- [x] 3. Build WaveLayer component with static rendering
  - [x] 3.1 Create `src/components/wave/WaveLayer.tsx`
    - Accept `WaveLayerProps` including layerIndex, color, opacity, speedMultiplier, amplitudeMultiplier, yOffset
    - Render single SVG `<path>` element with generated wave path
    - Apply color and opacity from props
    - Use `useRef` for path element reference (needed for GSAP animation later)
    - Calculate responsive amplitude and wavelength based on viewport dimensions
    - _Requirements: 1.1, 1.3, 2.1, 2.2, 2.3, 3.5_

  - [ ]* 3.2 Write unit tests for WaveLayer component
    - Test component renders SVG path element
    - Test correct color and opacity applied from props
    - Test path updates when viewport dimensions change
    - _Requirements: 1.1, 2.1_

- [x] 4. Implement theme color extraction hook
  - [x] 4.1 Create `src/hooks/useThemeColors.ts`
    - Implement hook that extracts wave colors from CSS custom properties
    - Define light mode color array (pastel purple, lavender, soft pink)
    - Define dark mode color array (indigo, violet, deep purple)
    - Detect theme using `html.dark` class with MutationObserver
    - Listen for system preference changes using `matchMedia('(prefers-color-scheme: dark)')`
    - Return `{ waveColors: string[], isDarkMode: boolean }`
    - _Requirements: 2.1, 2.2, 2.3, 2.5_

  - [ ]* 4.2 Write unit tests for useThemeColors hook
    - Test returns correct colors for light mode
    - Test returns correct colors for dark mode
    - Test detects theme changes when `html.dark` class is toggled
    - Test falls back to default colors when CSS variables unavailable
    - _Requirements: 2.1, 2.2, 2.5_

- [x] 5. Implement responsive configuration hook
  - [x] 5.1 Create `src/hooks/useResponsiveWaveConfig.ts`
    - Implement hook that returns `WaveConfig` based on viewport size
    - Define mobile configuration (<768px): 2 layers, amplitude 40px, wavelength 300px, baseSpeed 25s
    - Define desktop configuration (≥768px): 4 layers, amplitude 60px, wavelength 500px, baseSpeed 20s
    - Listen to window resize events with 300ms debounce
    - Return complete `WaveConfig` object with geometry, timing, and layer configurations
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [ ]* 5.2 Write unit tests for useResponsiveWaveConfig hook
    - Test mobile viewport (<768px) returns 2 layers
    - Test desktop viewport (≥768px) returns 4 layers
    - Test window resize triggers configuration update
    - Test debounce prevents excessive recalculations (300ms)
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 6. Checkpoint - Verify static wave rendering
  - Ensure all tests pass for components and hooks created so far
  - Manually test that WaveLayer renders visible wave path in browser
  - Verify theme colors are correctly extracted from CSS variables
  - Ask the user if questions arise

- [x] 7. Implement GSAP animation hook
  - [x] 7.1 Create `src/hooks/useWaveAnimation.ts`
    - Accept array of `WaveLayerConfig` and `enabled` boolean
    - Create GSAP timeline using `gsap.timeline()`
    - For each layer, add `gsap.to()` animation with horizontal translation (x: wavelength)
    - Use infinite repeat (`repeat: -1`) with linear easing (`ease: 'none'`)
    - Apply different durations per layer using `speedMultiplier` from config
    - Use modifiers to wrap animation at wavelength boundary for seamless loop
    - Implement Page Visibility API to pause timeline when tab hidden
    - Return `{ timeline, isAnimating }` object
    - Clean up timeline in `useEffect` cleanup function
    - _Requirements: 1.2, 1.4, 1.5, 1.6, 4.4, 7.1, 7.2, 7.4, 7.5_

  - [ ]* 7.2 Write unit tests for useWaveAnimation hook
    - Test GSAP timeline is created with correct configuration
    - Test animations have infinite repeat and linear easing
    - Test timeline is paused when page visibility changes to hidden
    - Test timeline is cleaned up on component unmount
    - _Requirements: 7.1, 7.2, 7.5_

- [ ] 8. Implement performance monitoring hook
  - [ ] 8.1 Create `src/hooks/usePerformanceMonitor.ts`
    - Accept GSAP timeline reference as parameter
    - Use `requestAnimationFrame` to count frames per second
    - Check FPS every second and log warning if below 45fps
    - Dispatch custom event `wave:reduce-complexity` when low FPS detected
    - Clean up animation frame on unmount
    - _Requirements: 1.4, 4.1, 4.3, 4.6_

  - [ ]* 8.2 Write unit tests for usePerformanceMonitor hook
    - Test frame counting logic works correctly
    - Test warning is logged when FPS drops below 45
    - Test custom event is dispatched for low FPS
    - Test cleanup cancels animation frame on unmount
    - _Requirements: 4.1, 4.3_

- [ ] 9. Build WaveBackground container component
  - [ ] 9.1 Create `src/components/wave/WaveBackground.tsx`
    - Accept `WaveBackgroundProps` with optional enabled, layerCount, speedMultiplier, maxAmplitude
    - Use `useResponsiveWaveConfig` to get viewport-based configuration
    - Use `useThemeColors` to get theme-aware color palette
    - Use `useWaveAnimation` to create and manage GSAP timeline
    - Use `usePerformanceMonitor` to track animation performance
    - Detect `prefers-reduced-motion` using `matchMedia('(prefers-reduced-motion: reduce)')`
    - Render SVG container with fixed positioning and z-index 0
    - Render multiple `WaveLayer` components based on configuration
    - Pass timeline reference, colors, and config to each WaveLayer
    - Add `pointer-events: none` to container for click-through behavior
    - _Requirements: 1.1, 1.2, 3.1, 3.2, 3.3, 3.4, 4.2, 6.1, 6.3, 7.6_

  - [ ]* 9.2 Write unit tests for WaveBackground component
    - Test component renders without crashing
    - Test correct number of layers rendered for desktop viewport
    - Test correct number of layers rendered for mobile viewport
    - Test props are correctly passed to WaveLayer components
    - Test component does not render animation when enabled=false
    - _Requirements: 1.1, 3.1, 5.2, 5.3_

- [ ] 10. Build StaticWaveFallback component
  - [ ] 10.1 Create `src/components/wave/StaticWaveFallback.tsx`
    - Render static wave shapes using CSS gradient (no animation)
    - Use theme-aware colors from CSS custom properties
    - Apply lower opacity for subtle effect (15% light mode, 25% dark mode)
    - Use linear gradient from bottom with wave-like color stops
    - Add `aria-hidden="true"` attribute (decorative element)
    - _Requirements: 6.1, 6.2, 8.2, 8.4_

  - [ ]* 10.2 Write unit tests for StaticWaveFallback component
    - Test component renders gradient element
    - Test aria-hidden attribute is present
    - Test theme-aware styling is applied
    - _Requirements: 6.1, 8.4_

- [ ] 11. Build WaveErrorBoundary component
  - [ ] 11.1 Create `src/components/wave/WaveErrorBoundary.tsx`
    - Implement React error boundary class component
    - Implement `static getDerivedStateFromError()` to catch errors
    - Implement `componentDidCatch()` to log errors to console
    - Return `null` on error to render nothing (graceful degradation)
    - Accept children prop and render children when no error
    - _Requirements: 8.5, 8.6_

  - [ ]* 11.2 Write unit tests for WaveErrorBoundary component
    - Test error boundary catches rendering errors
    - Test error boundary renders nothing when error occurs
    - Test error boundary renders children when no error
    - Test error is logged to console when caught
    - _Requirements: 8.5, 8.6_

- [ ] 12. Checkpoint - Verify animation and fallbacks work
  - Ensure all component tests pass
  - Test animation runs smoothly in browser
  - Test prefers-reduced-motion shows static fallback
  - Test theme switching updates colors correctly
  - Test error boundary handles component failures gracefully
  - Ask the user if questions arise

- [ ] 13. Integrate WaveBackground into App.tsx
  - [ ] 13.1 Add WaveBackground to App component
    - Import `WaveBackground` and `WaveErrorBoundary` from `@/components/wave`
    - Wrap `WaveBackground` in `WaveErrorBoundary`
    - Place components inside `BrowserRouter`, before `ScrollToTop` and routes
    - Ensure wave renders behind all other content
    - _Requirements: 3.1, 3.2, 7.3_

  - [ ]* 13.2 Write integration test for App with WaveBackground
    - Test App renders without errors with WaveBackground present
    - Test WaveBackground does not interfere with routing
    - Test navigation works correctly with wave animation active
    - _Requirements: 3.1, 7.3_

- [ ] 14. Add CSS styles for wave background
  - [ ] 14.1 Update `src/App.css` or create `src/components/wave/wave.css`
    - Add `.wave-background` class with fixed positioning and z-index 0
    - Add `pointer-events: none` for click-through
    - Add `overflow: hidden` to prevent scrollbars
    - Add `will-change: transform` and `transform: translateZ(0)` for GPU acceleration
    - Add `.wave-static` class for static fallback gradient
    - Add dark mode variant for static fallback using `html.dark` selector
    - Ensure `#root > *` has `position: relative` and `z-index: 1`
    - _Requirements: 3.1, 3.4, 4.2, 6.1_

  - [ ]* 14.2 Verify CSS styles with visual inspection
    - Test wave appears behind all content
    - Test pointer events pass through wave to content
    - Test GPU acceleration is active (check DevTools Layers panel)
    - Test static fallback gradient displays correctly
    - _Requirements: 3.1, 3.4, 4.2_

- [ ] 15. Write end-to-end tests with Playwright
  - [ ]* 15.1 Create `e2e/wave-background.spec.ts`
    - Test wave background displays correctly on desktop viewport (1440px)
    - Test correct number of layers rendered (4 on desktop, 2 on mobile)
    - Test wave animation runs smoothly without console errors
    - Test theme toggle updates wave colors within 300ms
    - Test prefers-reduced-motion renders static fallback
    - Test buttons and links remain clickable over wave background
    - Test window resize updates layer count correctly
    - Capture visual regression screenshots for light and dark modes
    - _Requirements: 1.1, 1.4, 2.5, 3.4, 5.2, 5.3, 5.4, 6.1, 8.1, 8.3_

  - [ ]* 15.2 Create performance test in Playwright
    - Measure FPS during wave animation (target: ≥45fps)
    - Use `requestAnimationFrame` to count frames over 2 seconds
    - Log warning if FPS below target on reference hardware
    - _Requirements: 1.4, 4.1, 4.3_

- [ ] 16. Cross-browser compatibility testing
  - [ ]* 16.1 Test on Chrome, Firefox, Safari, Edge
    - Run e2e tests on all target browsers (last 2 major versions)
    - Verify wave animation works consistently across browsers
    - Verify no JavaScript errors or console warnings
    - Verify CSS gradient fallback works when needed
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 17. Final checkpoint - Complete testing and verification
  - Ensure all tests pass (unit, integration, e2e)
  - Verify performance meets targets (≥45fps, <5% CPU)
  - Test on mobile devices (375px viewport)
  - Test accessibility with screen reader
  - Verify WCAG AA contrast ratios maintained
  - Confirm no interference with existing animations
  - Ask the user if questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Testing tasks validate correctness properties and edge cases
- Property-based tests are not applicable for this feature (UI/visual animation without universal properties)
- Animation is performance-sensitive: monitor FPS and CPU usage throughout implementation
- Use hardware acceleration (GPU) for optimal performance on all devices
- Graceful degradation strategy ensures feature fails silently without breaking the site
