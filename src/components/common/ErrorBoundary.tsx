import React, { Component, ErrorInfo, ReactNode } from 'react';
import { masterOrchestrator } from '../../agents/KokaviyahsGuard/core/MasterOrchestrator';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }

    static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI
        return {
            hasError: true,
            error,
            errorInfo: null
        };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Log error to KokaviYAH'sGuard for analysis
        console.error('ErrorBoundary caught an error:', error, errorInfo);

        // Send error to KokaviYAH'sGuard agents for analysis
        this.notifyKokaviyahsGuard(error, errorInfo);

        this.setState({
            error,
            errorInfo
        });
    }

    private notifyKokaviyahsGuard(error: Error, errorInfo: ErrorInfo) {
        // Send error to the Error Detection Agent
        try {
            masterOrchestrator.sendMessage({
                from: 'ERROR_BOUNDARY',
                to: 'error-detector',
                type: 'ERROR' as any,
                priority: 1,
                payload: {
                    error: {
                        message: error.message,
                        stack: error.stack,
                        componentStack: errorInfo.componentStack
                    },
                    timestamp: new Date().toISOString(),
                    location: window.location.pathname
                },
                requiresResponse: false
            });
        } catch (e) {
            console.error('Failed to notify KokaviYAH\'sGuard:', e);
        }
    }

    private handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        });
    };

    render() {
        if (this.state.hasError) {
            // Custom fallback UI
            if (this.props.fallback) {
                return <>{this.props.fallback}</>;
            }

            // Default error UI
            return (
                <div className="error-boundary-container" style={{
                    padding: '40px',
                    margin: '20px',
                    backgroundColor: '#fee',
                    border: '1px solid #fcc',
                    borderRadius: '8px',
                    fontFamily: 'Arial, sans-serif'
                }}>
                    <h2 style={{ color: '#c00', marginBottom: '20px' }}>
                        🚨 Something went wrong
                    </h2>

                    <div style={{ marginBottom: '20px' }}>
                        <p style={{ color: '#666', marginBottom: '10px' }}>
                            KokaviYAH'sGuard has detected an error and is analyzing the issue.
                        </p>

                        {this.state.error && (
                            <details style={{ marginTop: '20px' }}>
                                <summary style={{ cursor: 'pointer', color: '#666' }}>
                                    Error Details (for developers)
                                </summary>
                                <pre style={{
                                    backgroundColor: '#f5f5f5',
                                    padding: '10px',
                                    borderRadius: '4px',
                                    overflow: 'auto',
                                    marginTop: '10px',
                                    fontSize: '12px'
                                }}>
                                    {this.state.error.toString()}
                                    {this.state.errorInfo && this.state.errorInfo.componentStack}
                                </pre>
                            </details>
                        )}
                    </div>

                    <button
                        onClick={this.handleReset}
                        style={{
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '16px'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0056b3'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#007bff'}
                    >
                        Try Again
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}