import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Dapur Rasa ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = 'Maaf, terjadi gangguan saat memuat halaman dapur kami.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          friendlyMsg = `Akses data terkendala: ${parsed.error}`;
        }
      } catch {
        if (this.state.errorMessage) {
          friendlyMsg = this.state.errorMessage;
        }
      }

      return (
        <div className="min-h-screen bg-[#FFF9F0] text-[#292929] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E9DFCE] rounded-2xl p-8 text-center shadow-sm">
            <h1 className="font-['Playfair_Display'] text-2xl font-bold mb-3">
              Ups, Dapur Sedang Sibuk
            </h1>
            <p className="text-sm text-[#5C564E] mb-6 leading-relaxed">{friendlyMsg}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
