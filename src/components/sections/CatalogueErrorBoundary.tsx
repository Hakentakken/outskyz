"use client";

import { Component, type ReactNode } from "react";

type Props = { label: string; children: ReactNode };

/** Keep a delayed or unavailable catalogue section from blocking the page. */
export class CatalogueErrorBoundary extends Component<
  Props,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <section
          className="px-6 py-16 text-center"
          aria-label={this.props.label}
        >
          <p className="text-ivory/70">
            {this.props.label} are temporarily unavailable. Please try again.
          </p>
          <button
            className="border-gold/40 text-gold mt-4 rounded-sm border px-6 py-3"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
