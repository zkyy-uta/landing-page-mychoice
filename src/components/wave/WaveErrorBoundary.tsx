/**
 * WaveErrorBoundary Component
 *
 * React error boundary that catches rendering errors in the wave animation
 * subsystem and degrades gracefully by rendering nothing. This ensures the
 * wave background feature fails silently without breaking the rest of the site.
 *
 * **Validates: Requirements 8.5, 8.6**
 */

import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

/**
 * Props for WaveErrorBoundary
 */
export interface WaveErrorBoundaryProps {
  /** Child components to render */
  children: ReactNode;
  /** Optional fallback render function when error occurs */
  fallback?: ((error: Error) => ReactNode) | ReactNode;
}

/**
 * State for WaveErrorBoundary
 */
interface WaveErrorBoundaryState {
  /** Whether an error has been caught */
  hasError: boolean;
  /** The caught error */
  error: Error | null;
}

/**
 * Error boundary component that catches errors in its child component tree.
 * When an error occurs, it renders nothing (graceful degradation) to ensure
 * the rest of the application continues to function.
 */
export class WaveErrorBoundary extends Component<
  WaveErrorBoundaryProps,
  WaveErrorBoundaryState
> {
  constructor(props: WaveErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  /**
   * Called when a child component throws during rendering.
   * Updates state to trigger re-render with fallback.
   */
  static getDerivedStateFromError(error: Error): WaveErrorBoundaryState {
    return { hasError: true, error };
  }

  /**
   * Called after an error has been caught. Logs the error to console
   * for debugging while maintaining graceful degradation.
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error(
      '[WaveErrorBoundary] Wave animation error caught:',
      error,
      errorInfo.componentStack
    );
  }

  render(): ReactNode {
    if (this.state.hasError) {
      // Return null for graceful degradation - render nothing
      // If a fallback is provided, render it instead
      if (this.props.fallback) {
        if (typeof this.props.fallback === 'function') {
          return (this.props.fallback as (error: Error) => ReactNode)(
            this.state.error!
          );
        }
        return this.props.fallback;
      }
      return null;
    }

    return this.props.children;
  }
}
