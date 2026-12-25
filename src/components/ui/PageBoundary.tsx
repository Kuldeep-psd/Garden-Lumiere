import { Component, type ReactNode } from "react";

/** Keep navigation available when a lazy page fails to load or render. */
export class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return <section className="page-error" role="alert">
      <h1>This page couldn’t open.</h1>
      <p>Reload to try again. Your stored film data is safe.</p>
      <button type="button" onClick={() => window.location.reload()}>Reload page</button>
      <a href="#/garden">Return to the garden</a>
    </section>;
  }
}
