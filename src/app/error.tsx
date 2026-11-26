import { Component, type ReactNode } from 'react';
import { MagnetButton } from '../components/ui';

/** 화면에 보여 줄 오류 (네트워크 실패 등) */
export function ErrorView({ title = '창밖이 잘 안 보여요', detail, onRetry }: { title?: string; detail?: string; onRetry?: () => void }) {
  return (
    <div className="page state-page" role="alert">
      <svg className="state-art" width="140" height="120" viewBox="0 0 140 120" aria-hidden="true">
        <rect x="10" y="8" width="120" height="100" rx="6" fill="#7A4E32" />
        <rect x="20" y="18" width="100" height="80" fill="var(--sky-bottom)" />
        <rect x="20" y="18" width="100" height="80" fill="rgba(235,238,240,.75)" />
        <path d="M34 40c14-8 30 6 44-2s26 4 30 0M34 62c12-6 28 6 46-2" stroke="#9AA3AC" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="67" y="18" width="6" height="80" fill="#7A4E32" />
        <rect x="20" y="54" width="100" height="6" fill="#7A4E32" />
      </svg>
      <h1>{title}</h1>
      {detail && <p className="state-detail">{detail}</p>}
      {onRetry && <MagnetButton onClick={onRetry}>창문 다시 열기</MagnetButton>}
    </div>
  );
}

/** Error Boundary (Next.js의 error.tsx 역할) */
export default class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (this.state.error)
      return (
        <ErrorView
          detail="화면을 그리다 문제가 생겼어요. 다시 열어 볼게요."
          onRetry={() => this.setState({ error: null })}
        />
      );
    return this.props.children;
  }
}
