import { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#050505] p-6 text-white">
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#111315] p-6 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#F59E0B]" />
            <h1 className="mt-4 text-2xl font-bold text-white">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#A0A0A0]">
              Please reload the page. If this happened while managing apps, verify
              that you are signed in with the authorized Admin account.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0D8272] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#16C9B7] hover:text-[#050505]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
