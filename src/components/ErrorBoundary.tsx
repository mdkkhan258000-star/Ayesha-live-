import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#14081E] p-6 text-white">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#210F33] p-6 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-[#F4C44E]">
              Mayesha Live Recovery
            </h1>
            <p className="text-xs text-[#D6C3E8] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] w-full rounded-xl bg-[#E81C7A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D1166C]"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
