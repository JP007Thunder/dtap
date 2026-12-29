"use client";

import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * If WebGL context creation, a shader or any 3D code throws at runtime, the
 * boundary swaps the canvas for the static CSS card instead of breaking the page.
 */
export class SceneBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.warn("[Aurum Tap 3D] Scene failed, showing static fallback:", error.message);
  }

  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
