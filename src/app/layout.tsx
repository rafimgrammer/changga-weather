import type { ReactNode } from 'react';
import { DebugPanel } from '../components/DebugPanel';
import { Attribution, PaperTexture, SoundToggle } from '../components/ui';
import { Link } from '../router/router';

/** 모든 페이지가 공유하는 틀 (Next.js의 app/layout.tsx 역할) */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="room">
      <PaperTexture />
      <div className="shell">
        <header className="topbar">
          <Link to="/" className="brand" aria-label="하늘, 열다 첫 화면">
            <svg width="22" height="22" viewBox="0 0 64 64" aria-hidden="true">
              <rect x="6" y="6" width="52" height="52" rx="6" fill="currentColor" />
              <rect x="13" y="13" width="38" height="38" fill="var(--sky-bottom)" />
              <rect x="30" y="13" width="4" height="38" fill="currentColor" />
              <rect x="13" y="30" width="38" height="4" fill="currentColor" />
            </svg>
            하늘, 열다
          </Link>
          <SoundToggle />
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <Attribution />
        </footer>
      </div>
      <DebugPanel />
    </div>
  );
}
