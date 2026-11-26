import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CitySearch } from '../../../components/CitySearch';
import { MemoCard } from '../../../components/MemoCard';
import { ShareSheet } from '../../../components/ShareSheet';
import { Sheet } from '../../../components/Sheet';
import { NoteSheet } from '../../../components/sheets/NoteSheet';
import { RadioSheet } from '../../../components/sheets/RadioSheet';
import { WardrobeSheet } from '../../../components/sheets/WardrobeSheet';
import { CountUp, Icon, MagnetButton } from '../../../components/ui';
import { WeatherIcon } from '../../../components/WeatherIcon';
import { Window } from '../../../components/window/Window';
import { useSky } from '../../../context/SkyContext';
import { FetchError, isAbort } from '../../../lib/fetcher';
import { getCoords, requestCoords } from '../../../lib/geo';
import { fetchForecast, getPlaceById, resolvePlaceByName, type Place } from '../../../lib/openMeteo';
import { backListKey, findRegion, regionPlace, resolveRegion } from '../../../lib/korea';
import { pushRecent } from '../../../lib/recent';
import { bestStation, songLabel, stationsFor } from '../../../lib/music';
import { foodsFor, todosFor } from '../../../lib/picks';
import { bestGarment, outfitFor, weatherLine } from '../../../lib/recommend';
import { CONDITION_LABEL, toWeather, type Weather } from '../../../lib/sky';
import { Link, placeHref, useHead } from '../../../router/router';
import type { PageProps } from '../../../router/routes';
import Loading from '../../loading';
import { ErrorView } from '../../error';
import NotFound from '../../not-found';

type Status =
  | { kind: 'loading' }
  | { kind: 'ready'; place: Place }
  | { kind: 'error'; message: string }
  | { kind: 'notfound' }
  | { kind: 'geo' };

type SheetKind = 'outfit' | 'music' | 'food' | 'todo' | 'share' | null;

/** 도시별 동적 경로 (#/city/서울?id=…, #/city/here = 내 위치) */
export default function CityPage({ params, query }: PageProps) {
  const name = params.name;
  const isHere = name === 'here';
  const id = Number(query.get('id')) || undefined;
  const kr = query.get('kr') ?? undefined;
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const { setWeather, effective } = useSky();

  useEffect(() => {
    const ctrl = new AbortController();
    setStatus({ kind: 'loading' });
    (async () => {
      let place: Place | null = null;
      if (isHere) {
        let c = getCoords();
        if (!c) {
          try {
            c = await requestCoords();
          } catch {
            setStatus({ kind: 'geo' });
            return;
          }
        }
        place = { name: '내 위치', lat: c.lat, lon: c.lon };
      } else {
        // 1) 국내 행정구역 키  2) 지오코딩 id  3) 이름이 국내 시·군·구와 맞으면 그 좌표  4) 지오코딩 검색
        const region = kr ? await resolveRegion(kr) : null;
        if (region) place = regionPlace(region);
        else if (id) place = await getPlaceById(id, ctrl.signal);
        if (!place) {
          const local = await findRegion(name);
          place = local ? regionPlace(local) : await resolvePlaceByName(name, ctrl.signal);
        }
      }
      if (!place) return setStatus({ kind: 'notfound' });
      const raw = await fetchForecast(place.lat, place.lon, ctrl.signal);
      setWeather(toWeather(raw));
      if (!isHere) pushRecent(place);
      setStatus({ kind: 'ready', place });
    })().catch((e) => {
      if (isAbort(e)) return;
      setStatus({ kind: 'error', message: e instanceof FetchError ? e.message : '알 수 없는 문제가 생겼어요.' });
    });
    return () => ctrl.abort();
  }, [name, id, kr, isHere, attempt, setWeather]);

  useEffect(() => () => setWeather(null), [setWeather]);

  if (status.kind === 'loading') return <Loading />;
  if (status.kind === 'notfound') return <NotFound what={`'${name}' 동네 창문`} />;
  if (status.kind === 'error')
    return <ErrorView detail={`${status.message} 잠시 뒤에 다시 열어 볼까요?`} onRetry={() => setAttempt((a) => a + 1)} />;
  if (status.kind === 'geo')
    return (
      <div className="page">
        <h1 className="ask">어느 동네 창문을 열까요?</h1>
        <p className="state-detail">위치를 쓸 수 없어서 내 창문은 못 열었어요. 도시를 골라 주세요.</p>
        <CitySearch autoFocus />
      </div>
    );
  if (!effective) return <Loading />;
  return <CityView place={status.place} w={effective} isHere={isHere} />;
}

const PAPERS = ['#F3E3A0', '#E8D6C2', '#D8E2CC', '#E4D3D6'];
const ROTS = [-2.2, 1.8, 1.4, -1.6];

function CityView({ place, w, isHere }: { place: Place; w: Weather; isHere: boolean }) {
  const c = w.condition;
  const p = w.phase;
  const best = bestGarment(w);
  const [tier, setTier] = useState<number | null>(null);
  const [music, setMusic] = useState<number | null>(null); // 고른 장르 (null = 오늘 추천 장르)
  const [musicVariant, setMusicVariant] = useState(0);
  const [food, setFood] = useState(0);
  const [todo, setTodo] = useState(0);
  const [sheet, setSheet] = useState<SheetKind>(null);

  // 날씨(또는 디버그 강제값)가 바뀌면 고른 것들을 처음으로
  const sceneKey = `${c}-${p}-${Math.round(w.feels)}-${Math.round(w.windSpeed)}`;
  useEffect(() => {
    setTier(null);
    setMusic(null);
    setMusicVariant(0);
    setFood(0);
    setTodo(0);
  }, [sceneKey]);

  const outfit = outfitFor(w, tier ?? best);
  const stations = useMemo(() => stationsFor(w, c, p, musicVariant), [w, c, p, musicVariant]);
  const bestMusic = useMemo(() => bestStation(w, c, p), [w, c, p]);
  const foods = useMemo(() => foodsFor(w, c, p), [w, c, p]);
  const todos = useMemo(() => todosFor(w, c, p), [w, c, p]);
  const line = weatherLine(w, c);
  const musicIdx = music ?? bestMusic;
  const st = stations[musicIdx];
  const fd = foods[food % foods.length];
  const td = todos[todo % todos.length];
  const fogged = c === 'rain' || c === 'storm' || c === 'fog' || c === 'snow' || w.feels <= 5;
  // 유리창 빗방울 세기: 지금 강수량(mm/h) 기준, 곧 비 올 때는 살짝만
  const glassRain =
    c === 'storm' ? Math.max(0.8, Math.min(1, 0.4 + w.precip / 6)) :
    c === 'rain' ? Math.max(0.35, Math.min(1, 0.35 + w.precip / 6)) :
    w.hours.slice(0, 2).some((h) => h.pop >= 60) ? 0.12 : 0;

  const title = `${place.name} · ${Math.round(w.temp)}° ${CONDITION_LABEL[c]} · 오늘 뭐 입지`;
  useHead(title, `${place.name} 오늘 날씨: ${line} 추천 코디는 ${outfit.headline}.`);

  const placeSub = isHere ? '지금 있는 곳' : [place.admin1, place.country].filter(Boolean).join(' · ');
  const close = () => setSheet(null);
  const now = new Date(w.now);
  const dateLabel = `${now.getUTCMonth() + 1}월 ${now.getUTCDate()}일 ${'일월화수목금토'[w.weekday]}요일`;

  // 국내 지역이면 고르던 목록(예: 양평군의 읍·면·동)으로 돌아감
  const backAt = place.kr ? backListKey(place.kr) : null;
  const backTo = backAt ? `/?at=${encodeURIComponent(backAt)}` : '/';

  return (
    <div className="page city">
      <div className="city-head">
        <Link to={backTo} className="back" aria-label="지역 목록으로 돌아가기">
          {Icon.back}
        </Link>
        <div>
          <h1>{place.name}</h1>
          <p>
            {placeSub}
            {placeSub ? ' · ' : ''}
            {dateLabel}
          </p>
        </div>
        <button type="button" className="icon-btn" aria-label="오늘의 날씨 공유하기" onClick={() => setSheet('share')}>
          {Icon.share}
        </button>
      </div>

      <Window fogged={fogged} rain={glassRain}>
        <div className="glass-text">
          <CountUp value={w.temp} className="big-temp" />
          <p className="glass-desc">
            <WeatherIcon condition={c} phase={p} size={26} />
            <span>
              {CONDITION_LABEL[c]} · 체감 {Math.round(w.feels)}° · 바람 {Math.round(w.windSpeed)}m/s · 습도 {Math.round(w.humidity)}%
            </span>
          </p>
          <p className="glass-range">
            최고 {Math.round(w.hi)}° · 최저 {Math.round(w.lo)}° · 강수확률 {Math.round(w.popMax)}%
          </p>
        </div>
      </Window>

      <motion.p key={line} className="hand-line" initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.25 }}>
        {line}
      </motion.p>

      <section className="memos" aria-label="오늘의 추천">
        <MemoCard
          index={0}
          label="옷차림"
          title={outfit.headline}
          why={outfit.why}
          paper={PAPERS[0]}
          rot={ROTS[0]}
          onOpen={() => setSheet('outfit')}
          cta="옷장 열어 보기"
          extra={
            outfit.accessories.length ? (
              <span className="memo-chips">
                {outfit.accessories.slice(0, 3).map((a) => (
                  <span key={a}>{a}</span>
                ))}
              </span>
            ) : undefined
          }
        />
        <MemoCard
          index={1}
          label="음악"
          title={songLabel(st.songs[0])}
          why={st.why}
          paper={PAPERS[1]}
          rot={ROTS[1]}
          onOpen={() => setSheet('music')}
          cta="라디오 켜기"
          extra={<span className="memo-sub">{songLabel(st.songs[1])}</span>}
        />
        <MemoCard
          index={2}
          label="먹을거"
          title={fd.title}
          why={fd.why}
          paper={PAPERS[2]}
          rot={ROTS[2]}
          onOpen={() => setSheet('food')}
          cta={`메뉴 ${foods.length}개 보기`}
        />
        <MemoCard
          index={3}
          label="할 일"
          title={td.title}
          why={td.why}
          paper={PAPERS[3]}
          rot={ROTS[3]}
          onOpen={() => setSheet('todo')}
          cta={`할 일 ${todos.length}개 보기`}
        />
      </section>

      <div className="city-actions">
        <MagnetButton onClick={() => setSheet('share')}>
          {Icon.share} 오늘의 창문 공유하기
        </MagnetButton>
      </div>

      <Sheet open={sheet === 'outfit'} onClose={close} label="옷차림 고르기" className="tone-closet">
        <WardrobeSheet w={w} tier={tier ?? best} best={best} onTier={(t) => setTier(t)} />
      </Sheet>
      <Sheet open={sheet === 'music'} onClose={close} label="오늘의 음악" className="tone-radio">
        <RadioSheet
          stations={stations}
          index={musicIdx}
          best={bestMusic}
          onIndex={setMusic}
          onMore={() => setMusicVariant((v) => v + 1)}
          city={place.name}
          line={line}
        />
      </Sheet>
      <Sheet open={sheet === 'food'} onClose={close} label="오늘의 먹을거" className="tone-note">
        <NoteSheet kicker="먹을거" title="오늘 뭐 먹지" picks={foods} index={food % foods.length} onIndex={setFood} />
      </Sheet>
      <Sheet open={sheet === 'todo'} onClose={close} label="오늘의 할 일" className="tone-note">
        <NoteSheet kicker="할 일" title="오늘 뭐 하지" picks={todos} index={todo % todos.length} onIndex={setTodo} />
      </Sheet>
      <Sheet open={sheet === 'share'} onClose={close} label="오늘의 창문 공유">
        <ShareSheet
          data={{
            city: place.name,
            condition: c,
            phase: p,
            temp: w.temp,
            desc: `${CONDITION_LABEL[c]} · 체감 ${Math.round(w.feels)}° · 바람 ${Math.round(w.windSpeed)}m/s`,
            line,
            date: dateLabel,
            items: [
              { label: '옷차림', title: outfit.headline },
              { label: '음악', title: songLabel(st.songs[0]) },
              { label: '먹을거', title: fd.title },
              { label: '할 일', title: td.title },
            ],
          }}
          link={isHere ? null : `${location.origin}${location.pathname}#${placeHref(place)}`}
        />
      </Sheet>
    </div>
  );
}
