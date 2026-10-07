import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error inside Sequoia app:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.hash = '#/home';
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-surface p-4 text-center">
          <div className="max-w-sm w-full p-6 rounded-3xl bg-surface-container shadow-[0px_20px_40px_rgba(52,38,32,0.14),inset_0px_1.5px_0px_rgba(255,255,255,0.8)] border border-outline-variant/30 flex flex-col items-center">
            {/* Terracotta Emblem */}
            <div className="w-14 h-14 rounded-2xl bg-surface-container-lowest p-2 shadow-inner border border-surface-container-highest/60 flex items-center justify-center mb-3">
              <img
                src="/assets/brand/sequoia-leaf.png"
                alt="Sequoia Leaf"
                className="w-full h-full object-contain filter grayscale contrast-125 opacity-70"
              />
            </div>

            <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">
              Sanctuary Interruption
            </span>
            <h1 className="font-serif text-2xl font-semibold text-on-surface tracking-tight mt-1">
              Quiet Order Paused
            </h1>
            <p className="text-xs text-on-surface-variant max-w-[260px] mt-2 leading-relaxed">
              An unexpected disturbance occurred while rendering this study space. Your session credentials and saved points remain safe.
            </p>

            <button
              type="button"
              onClick={this.handleReset}
              className="mt-6 w-full py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-md active:scale-[0.98] transition-all cursor-pointer"
            >
              Return to Sanctuary
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
