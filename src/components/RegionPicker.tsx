import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { isAbort } from '../lib/fetcher';
import { childLabel, hasDongs, loadDongs, PROVINCES, regionPlace, resolveRegion, type Level, type Region } from '../lib/korea';
import { fetchNowMany, type NowLite } from '../lib/openMeteo';
import { Link, navigate, placeHref, useLocation } from '../router/router';

const LEVEL_NAME: Record<Level, string> = { sido: '시·도', sigungu: '시·군·구', gu: '구', dong: '읍·면·동' };

/**
 * 시·도 → 시·군·구 → (구) → 읍·면·동 순서로 한 단계씩 들어가며 고르기.
 * 위쪽 단계 표시로 "지금 몇 번째를 고르는 중인지", 칸마다 "안에 몇 곳이 있는지"를 보여 줌.
 */
export function RegionPicker() {
  const loc = useLocation();
  const onHome = loc.path === '/';
  const [path, setPath] = useState<Region[]>([]);
  const [, setDongsReady] = useState(hasDongs());
  const here = path[path.length - 1];
  const list = here?.children ?? PROVINCES;
  const [now, setNow] = useState<NowLite[] | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    void loadDongs().then(() => setDongsReady(true));
  }, []);

  // 주소의 ?at=경기도 양평군 → 그 목록을 펼친 채로 시작 (날씨 페이지에서 뒤로 왔을 때)
  const at = onHome ? loc.query.get('at') : null;
  useEffect(() => {
    if (!at) return;
    let alive = true;
    void resolveRegion(at).then((r) => {
      if (!alive || !r) return;
      const chain: Region[] = [];
      for (let x: Region | undefined = r; x; x = x.parent) chain.unshift(x);
      setPath(chain);
      requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'start' }));
    });
    return () => {
      alive = false;
    };
  }, [at]);

  useEffect(() => {
    const ctrl = new AbortController();
    setNow(null);
    setFailed(false);
    fetchNowMany(list, ctrl.signal)
      .then(setNow)
      .catch((e) => {
        if (!isAbort(e)) setFailed(true);
      });
    return () => ctrl.abort();
  }, [list]);

  const goTo = (next: Region[]) => {
    setPath(next);
    // 첫 화면이면 지금 보는 단계를 주소에 기록 (새 기록 없이 바꿔치기, 스크롤 그대로)
    if (onHome) {
      const key = next[next.length - 1]?.key;
      history.replaceState(null, '', key ? `#/?at=${encodeURIComponent(key)}` : '#/');
    }
    requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };

  const pickingWhat = here ? childLabel(here) : '시·도';
  const atDong = list[0]?.level === 'dong';

  return (
    <section className="rp" ref={box} aria-label="지역으로 찾기">
      <header className="rp-head">
        <h3>지역으로 찾기</h3>
        <p>시·도를 누르면 시·군·구가, 한 번 더 누르면 읍·면·동이 나와요.</p>
      </header>

      {/* 단계 표시: 고른 곳 → 지금 고르는 곳 → 남은 단계 */}
      <ol className="rp-steps">
        {path.map((r, i) => (
          <li key={r.key} className="done">
            <button type="button" onClick={() => goTo(path.slice(0, i))} aria-label={`${LEVEL_NAME[r.level]} 다시 고르기 (지금: ${r.name})`}>
              <span className="rp-step-no">{i + 1}</span>
              <span className="rp-step-text">
                <small>{LEVEL_NAME[r.level]}</small>
                {r.name}
              </span>
            </button>
          </li>
        ))}
        <li className="current" aria-current="step">
          <span className="rp-step-no">{path.length + 1}</span>
          <span className="rp-step-text">
            <small>{pickingWhat}</small>
            고르는 중
          </span>
        </li>
        {!atDong && (
          <li className="todo">
            <span className="rp-step-no">{path.length + 2}</span>
            <span className="rp-step-text">
              <small>{path.length === 0 ? '시·군·구' : '읍·면·동'}</small>
              다음
            </span>
          </li>
        )}
      </ol>

      <div className="rp-bar">
        {here ? (
          <>
            <button type="button" className="rp-back" onClick={() => goTo(path.slice(0, -1))}>
              ← 뒤로
            </button>
            <p className="rp-title">
              <b>{here.name}</b>의 {pickingWhat} {list.length}곳
            </p>
            <Link className="rp-whole" to={placeHref(regionPlace(here))}>
              {here.name} 전체 날씨
            </Link>
          </>
        ) : (
          <p className="rp-title">시·도 {list.length}곳</p>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={here?.key ?? 'root'}
          className="rp-grid"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.16 }}
        >
          {list.map((r, i) => {
            const n = now?.[i];
            const temp = n ? `${Math.round(n.temp)}°` : failed ? '' : '…';
            const name = path.length === 0 ? r.short : r.name;
            return (
              <li key={r.key}>
                {r.children || (r.level !== 'dong' && !hasDongs()) ? (
                  <button
                    type="button"
                    className="rp-tile more"
                    onClick={async () => {
                      // 읍·면·동 데이터가 아직이면 받은 뒤에 들어감
                      if (!r.children) await loadDongs();
                      if (r.children) goTo([...path, r]);
                      else navigate(placeHref(regionPlace(r)));
                    }}
                  >
                    <span className="rp-tile-top">
                      <span className="rp-name">{name}</span>
                      <span className="rp-temp">{temp}</span>
                    </span>
                    <span className="rp-sub">
                      {r.children ? `${childLabel(r)} ${r.children.length}곳` : '읍·면·동 보기'} <span aria-hidden="true">›</span>
                    </span>
                  </button>
                ) : (
                  <Link className="rp-tile leaf" to={placeHref(regionPlace(r))}>
                    <span className="rp-tile-top">
                      <span className="rp-name">{name}</span>
                      <span className="rp-temp">{temp}</span>
                    </span>
                    <span className="rp-sub">날씨 보기 →</span>
                  </Link>
                )}
              </li>
            );
          })}
        </motion.ul>
      </AnimatePresence>
    </section>
  );
}
