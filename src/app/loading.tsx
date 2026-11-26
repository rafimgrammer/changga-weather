import { Window } from '../components/window/Window';

/** 로딩 중 스켈레톤 (Suspense fallback · 데이터 불러오는 중) */
export default function Loading({ label = '창문 여는 중…' }: { label?: string }) {
  return (
    <div className="page" aria-busy="true">
      <div className="city-head">
        <span className="skeleton line" style={{ width: 90 }} />
      </div>
      <Window>
        <div className="glass-text">
          <span className="skeleton temp-skel" />
          <p className="loading-hand">{label}</p>
        </div>
      </Window>
      <span className="skeleton line wide" />
      <div className="memos">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton memo-skel" style={{ rotate: `${[-2, 1.5, 1, -1.5][i]}deg` }} />
        ))}
      </div>
    </div>
  );
}
