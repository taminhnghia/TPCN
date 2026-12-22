import React from 'react';
import { Link } from 'react-router-dom';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Đã xảy ra lỗi không mong muốn.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F5EC] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white border border-[#203C30]/15 p-8 text-center">
            <h1 className="font-display text-3xl text-[#142C24] mb-3">Đã có sự cố hiển thị</h1>
            <p className="text-sm text-[#555555] mb-6 leading-relaxed">{this.state.message}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium hover:bg-[#142C24] transition-colors"
              >
                Tải lại trang
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-5 py-2.5 border border-[#203C30]/25 text-[#203C30] text-sm font-medium hover:bg-[#F8F5EC] transition-colors"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
