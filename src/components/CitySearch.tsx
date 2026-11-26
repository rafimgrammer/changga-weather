import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { isAbort } from '../lib/fetcher';
import { requestCoords, type GeoFailure } from '../lib/geo';
import { searchPlaces, type Place } from '../lib/openMeteo';
import { hasDongs, loadDongs, regionPlace, searchRegions } from '../lib/korea';
import { loadRecent, placeKey, removeRecent } from '../lib/recent';
import { Link, navigate, placeHref } from '../router/router';
import { prefetch } from '../router/routes';
import { RegionPicker } from './RegionPicker';
import { Icon } from './ui';

const GEO_MSG: Record<GeoFailure, string> = {
  denied: '위치 권한이 꺼져 있어요. 어느 동네 창문을 열까요?',
  unavailable: '지금은 위치를 알 수 없어요. 도시를 골라 주세요.',
  timeout: '위치를 찾는 데 오래 걸려요. 도시를 골라 주세요.',
  unsupported: '이 브라우저는 위치를 지원하지 않아요. 도시를 골라 주세요.',
};

export function CitySearch({ autoFocus = false }: { autoFocus?: boolean }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Place[] | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [recent, setRecent] = useState(loadRecent);
  const [dongsReady, setDongsReady] = useState(hasDongs);
  useEffect(() => {
    void loadDongs().then(() => setDongsReady(true));
  }, []);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const listId = useId();

  useEffect(() => {
    const term = q.trim();
    if (term.length < 1) {
      setResults(null);
      setStatus('idle');
      return;
    }
    // 국내 행정구역은 바로 (네트워크 없이)
    const local = searchRegions(term).map(regionPlace);
    setResults(local.length ? local : null);
    setActive(-1);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setStatus('loading');
      searchPlaces(term, ctrl.signal)
        .then((r) => {
          // 지오코딩 결과 중 국내 시·군·구와 겹치는 건 빼고, 읍·면·동이나 해외 도시만 뒤에 붙임
          const names = new Set(local.map((p) => p.name.replace(/(시|군|구)$/, '')));
          const extra = r.filter((p) => !(p.countryCode === 'KR' && names.has(p.name.replace(/(시|군|구)$/, ''))));
          setResults([...local, ...extra].slice(0, 10));
          setActive(-1);
          setStatus('idle');
        })
        .catch((e) => {
          if (!isAbort(e)) setStatus('error');
        });
    }, 260);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, dongsReady]);

  const go = (p: Place) => navigate(placeHref(p));

  const useMyLocation = async () => {
    setGeoBusy(true);
    setGeoMsg(null);
    try {
      await requestCoords();
      navigate('/city/here');
    } catch (e) {
      const msg = GEO_MSG[(e as GeoFailure) ?? 'unavailable'];
      setGeoMsg(msg);
      toast(msg);
      input.current?.focus();
    } finally {
      setGeoBusy(false);
    }
  };

  return (
    <div className="city-search">
      {/* 주소 쪽지: 줄 위에 동네 이름을 적고, 귀퉁이 우표를 누르면 지금 있는 곳 */}
      <div className="addr-card">
        <span className="addr-tape" aria-hidden="true" />
        <label className="addr-label" htmlFor={`${listId}-input`}>
          받는 동네
        </label>
        <div className="addr-line">
        <input
          id={`${listId}-input`}
          ref={input}
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="양평, 봉평면, 강남 신사…"
          autoComplete="off"
          role="combobox"
          aria-expanded={!!results?.length}
          aria-controls={`${listId}-list`}
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          onKeyDown={(e) => {
            if (!results?.length) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(results.length - 1, a + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === 'Enter') {
              go(results[Math.max(0, active)]);
            }
          }}
        />
          {status === 'loading' && <span className="spinner" aria-label="찾는 중" />}
        </div>
        <div className="addr-foot">
          <p className="addr-note">
            {geoMsg ? (
              <span className="geo-msg" role="status">
                {geoMsg}
              </span>
            ) : (
              <>
                동네 이름을 적거나,
                <br />
                우표를 누르면 지금 있는 곳 창문을 열어요.
                <small>위치는 날씨 볼 때만 쓰고 저장하지 않아요.</small>
              </>
            )}
          </p>
          <button
            type="button"
            className="stamp"
            onClick={useMyLocation}
            disabled={geoBusy}
            onPointerEnter={() => prefetch('/city/here')}
            aria-label="내 위치로 창문 열기"
          >
            <span className="stamp-inner">
              <i aria-hidden="true">창가 우편</i>
              {Icon.pin}
              <b>{geoBusy ? '찾는 중' : '지금 여기'}</b>
            </span>
          </button>
        </div>
      </div>

      <ul className="results" id={`${listId}-list`} role="listbox" aria-label="검색 결과">
        <AnimatePresence>
          {results?.map((p, i) => (
            <motion.li
              key={`${p.kr ?? p.id}-${p.lat}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              initial={{ opacity: 0, y: -18, rotate: i % 2 ? 1.5 : -1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24, delay: i * 0.05 }}
            >
              <Link to={placeHref(p)} className={i === active ? 'active' : ''}>
                <strong>{p.name}</strong>
                <span>{[p.admin1, p.country].filter(Boolean).join(' · ')}</span>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {results && results.length === 0 && status === 'idle' && <p className="empty">그런 이름의 동네 창문은 못 찾았어요. 다른 이름으로 찾아볼까요?</p>}
      {status === 'error' && (
        <p className="empty">
          도시 목록을 불러오지 못했어요.{' '}
          <button type="button" className="text-btn" onClick={() => setQ((v) => v + ' ')}>
            다시 시도
          </button>
        </p>
      )}

      {recent.length > 0 && (
        <section className="chip-group" aria-label="최근 본 도시">
          <h3>최근 본 창문</h3>
          <div className="chips">
            {recent.map((p) => (
              <span key={placeKey(p)} className="chip removable">
                <Link to={placeHref(p)}>{p.name}</Link>
                <button
                  type="button"
                  aria-label={`${p.name} 최근 목록에서 지우기`}
                  onClick={() => {
                    removeRecent(placeKey(p));
                    setRecent(loadRecent());
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>
      )}
      <RegionPicker />
    </div>
  );
}
