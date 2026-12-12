import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('Switchback UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-paper px-6 text-ink">
          <div className="w-full max-w-md rounded-xl border border-red-500/30 bg-panel p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-800">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h1 className="font-serif text-3xl tracking-tight text-ink">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted leading-relaxed">
              {this.state.errorMessage}
            </p>
            <Button variant="accent" className="mt-6" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4" /> Reload Switchback
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
