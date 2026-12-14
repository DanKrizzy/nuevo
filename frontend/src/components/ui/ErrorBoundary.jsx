import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('Urugo render error:', error, info);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.silent) return null;

    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl text-forest-950">This page hit a snag</h1>
        <p className="mt-2 max-w-md text-sm leading-7 text-charcoal/60">
          Something unexpected happened while rendering. Refresh the page to try again.
        </p>
        <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-6">
          <RotateCcw className="h-4 w-4" /> Reload page
        </button>
      </div>
    );
  }
}
