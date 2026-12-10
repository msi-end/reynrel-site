import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Page error', error, info?.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-rv-ink">Something went wrong</h1>
          <p className="mt-2 text-rv-slate">This page could not be displayed. Please reload, or go back to the home page.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-rv-line px-4 py-2 text-sm font-medium text-rv-ink hover:bg-rv-soft">Reload</button>
            <a href="/" className="rounded-lg bg-rv-blue px-4 py-2 text-sm font-medium text-white hover:bg-rv-blue-dark">Home page</a>
          </div>
        </div>
      </div>
    );
  }
}
