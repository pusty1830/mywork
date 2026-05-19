import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="p-8 max-w-lg mx-auto mt-12">
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="text-accent text-sm font-mono mb-2">SOMETHING BROKE</div>
            <div className="text-lg font-semibold mb-2">An unexpected error occurred</div>
            <pre className="text-xs text-muted whitespace-pre-wrap break-words">
              {String(this.state.error?.message || this.state.error)}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-accent text-bg rounded-lg font-medium press"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
