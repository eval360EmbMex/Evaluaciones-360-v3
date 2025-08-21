import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    // You could also log the error to an external service here
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-100 p-4">
            <div className="bg-red-900/50 border border-red-700/50 rounded-lg p-8 text-center max-w-lg shadow-2xl">
                <h1 className="text-2xl font-bold text-red-400 mb-4">¡Oops! Algo salió mal.</h1>
                <p className="text-slate-300 mb-6">
                    Se ha producido un error inesperado en la aplicación. Nuestro equipo técnico ha sido notificado.
                </p>
                <details className="text-left bg-slate-800 p-2 rounded border border-slate-700 mb-6">
                    <summary className="cursor-pointer text-slate-400 text-sm">Detalles del error</summary>
                    <pre className="text-xs text-red-400 whitespace-pre-wrap mt-2 overflow-auto max-h-40">
                        {this.state.error?.toString()}
                    </pre>
                </details>
                <button
                    onClick={this.handleReload}
                    className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-6 rounded-lg transition duration-300"
                >
                    Recargar Aplicación
                </button>
            </div>
        </div>
      );
    }

    return this.props.children;
  }
}
