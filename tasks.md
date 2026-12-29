# Wave Background Animation - Task Checklist

## 1. Set up component structure and TypeScript interfaces
- [x] Create `src/components/wave/` directory
- [x] Create `src/components/wave/wave.types.ts` with all TypeScript interfaces
- [x] Define `WaveBackgroundProps`, `WaveLayerProps`, `WaveConfig`, `WaveLayerConfig`, `WaveState` interfaces
- [x] Create barrel export `src/components/wave/index.ts`

## 2. Implement wave path generation utility
- [x] 2.1 Create `src/utils/wavePathGenerator.ts` — `generateWavePath()` function using cubic Bezier curves
- [x] 2.2 Write unit tests for wave path generator — `src/utils/wavePathGenerator.test.ts`

## 3. Build WaveLayer component with static rendering
- [x] 3.1 Create `src/components/wave/WaveLayer.tsx` — single SVG `<path>` with responsive amplitude/wavelength
- [x] 3.2 Write unit tests for WaveLayer component — `src/components/wave/WaveLayer.test.tsx`

## 4. Implement theme color extraction hook
- [x] 4.1 Create `src/hooks/useThemeColors.ts` — light/dark mode colors, MutationObserver, matchMedia
- [x] 4.2 Write unit tests for useThemeColors hook — `src/hooks/useThemeColors.test.ts`

## 5. Implement responsive configuration hook
- [x] 5.1 Create `src/hooks/useResponsiveWaveConfig.ts` — mobile (2 layers) / desktop (4 layers) config with debounce
- [x] 5.2 Write unit tests for useResponsiveWaveConfig hook — `src/hooks/useResponsiveWaveConfig.test.ts`

## 6. Checkpoint - Verify static wave rendering
- [x] All tests pass for components and hooks created so far
- [x] WaveLayer renders visible wave path in browser
- [x] Theme colors correctly extracted from CSS variables

## 7. Implement GSAP animation hook
- [x] 7.1 Create `src/hooks/useWaveAnimation.ts` — GSAP timeline, infinite repeat, Page Visibility API
- [x] 7.2 Write unit tests for useWaveAnimation hook — `src/hooks/useWaveAnimation.test.ts`

## 8. Implement performance monitoring hook
- [x] 8.1 Create `src/hooks/usePerformanceMonitor.ts` — requestAnimationFrame FPS counting, low FPS warning, custom event
- [x] 8.2 Write unit tests for usePerformanceMonitor hook — `src/hooks/usePerformanceMonitor.test.ts`

## 9. Build WaveBackground container component
- [x] 9.1 Create `src/components/wave/WaveBackground.tsx` — orchestrates config, theme, animation, performance monitor
- [x] 9.2 Write unit tests for WaveBackground component — `src/components/wave/WaveBackground.test.tsx`

## 10. Build StaticWaveFallback component
- [x] 10.1 Create `src/components/wave/StaticWaveFallback.tsx` — CSS gradient fallback, aria-hidden, theme-aware
- [x] 10.2 Write unit tests for StaticWaveFallback component — `src/components/wave/StaticWaveFallback.test.tsx`

## 11. Build WaveErrorBoundary component
- [x] 11.1 Create `src/components/wave/WaveErrorBoundary.tsx` — React error boundary, graceful degradation
- [x] 11.2 Write unit tests for WaveErrorBoundary component — `src/components/wave/WaveErrorBoundary.test.tsx`

## 12. Checkpoint - Verify animation and fallbacks work
- [x] All component tests pass
- [x] Animation runs smoothly in browser
- [x] Prefers-reduced-motion shows static fallback
- [x] Theme switching updates colors correctly
- [x] Error boundary handles component failures gracefully

## 13. Integrate WaveBackground into App.tsx
- [x] 13.1 Add `WaveBackground` wrapped in `WaveErrorBoundary` to App component, inside `BrowserRouter`
- [x] 13.2 Write integration test for App with WaveBackground — `src/components/wave/AppIntegration.test.tsx`

## 14. Add CSS styles for wave background
- [x] 14.1 Create `src/components/wave/wave.css` — `.wave-background`, `.wave-static`, dark mode variants, `#root > *` z-index
- [x] 14.2 Verify CSS styles with visual inspection — computed-style e2e checks (fixed, z-index 0, pointer-events none, overflow hidden, translateZ(0) matrix, gradient fallback) plus light/dark/reduced-motion screenshots

## 15. Write end-to-end tests with Playwright
- [x] 15.1 Create `e2e/wave-background.spec.ts` — desktop/mobile layers, theme toggle, reduced motion, resize, clickability, visual regression
- [x] 15.2 Create performance test in Playwright — FPS measurement over 2 seconds, warns below 45fps (strict with `E2E_STRICT_FPS=1`)

## 16. Cross-browser compatibility testing
- [x] 16.1 Test on Chrome, Firefox, Safari, Edge — wave e2e on Chromium, Firefox, WebKit and Edge; wave tests pass in all four (pre-existing Explore promo test still fails on Firefox/WebKit, unrelated to wave)

## 17. Final checkpoint - Complete testing and verification
- [ ] Ensure all tests pass (unit, integration, e2e)
- [ ] Verify performance meets targets (≥45fps, <5% CPU)
- [ ] Test on mobile devices (375px viewport)
- [ ] Test accessibility with screen reader
- [ ] Verify WCAG AA contrast ratios maintained
- [ ] Confirm no interference with existing animations

---

## Summary

| Phase | Status | Completed |
|-------|--------|-----------|
| Core structure (Tasks 1-5) | ✅ Complete | 5/5 |
| Checkpoint 1 (Task 6) | ✅ Complete | 1/1 |
| Animation (Tasks 7-8) | ✅ Complete | 2/2 |
| Components (Tasks 9-11) | ✅ Complete | 3/3 |
| Checkpoint 2 (Task 12) | ✅ Complete | 1/1 |
| Integration (Task 13) | ✅ Complete | 2/2 |
| CSS (Task 14) | ✅ Complete | 2/2 |
| E2E Tests (Task 15) | ✅ Complete | 2/2 |
| Cross-browser (Task 16) | ✅ Complete | 1/1 |
| Final checkpoint (Task 17) | ⬜ Pending | 0/6 |

**Overall: 37 of 43 checklist items complete**

## Test Results
- Unit tests: **338 of 339 passing** (1 pre-existing failure in `notifications.test.ts`, unrelated to wave feature)
- TypeScript type checking: ✅ Passes with no errors
- Wave-specific tests: **57 of 57 passing**