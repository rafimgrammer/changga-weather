import { Link, useHead } from '../router/router';

/** 404 (Next.js의 not-found.tsx 역할) */
export default function NotFound({ what = '그런 창문' }: { what?: string }) {
  useHead('창문을 못 찾았어요 · 하늘, 열다');
  return (
    <div className="page state-page">
      <svg className="state-art" width="140" height="120" viewBox="0 0 140 120" aria-hidden="true">
        <rect x="10" y="8" width="120" height="100" rx="6" fill="none" stroke="#7A4E32" strokeWidth="6" strokeDasharray="10 8" />
        <text x="70" y="70" textAnchor="middle" fontSize="34" fill="currentColor" fontFamily="Gowun Batang, serif">
          ?
        </text>
      </svg>
      <h1>{what}은 못 찾았어요</h1>
      <p className="state-detail">주소가 바뀌었거나 없는 동네일 수 있어요.</p>
      <Link to="/" className="magnet solid as-link">
        다른 창문 열기
      </Link>
    </div>
  );
}
