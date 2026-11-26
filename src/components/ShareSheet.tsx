import { useEffect, useState } from 'react';
import { useSound } from '../context/SoundContext';
import { useToast } from '../context/ToastContext';
import { kakaoEnabled, preloadKakao, shareToKakao } from '../lib/kakao';
import { drawShareCard, type ShareCardData } from '../lib/shareImage';
import { MagnetButton } from './ui';

/** 공유: 카카오톡으로 보내기 · 오늘의 날씨 카드 이미지 저장 · 링크 복사 */
export function ShareSheet({ data, link }: { data: ShareCardData; link: string | null }) {
  const [img, setImg] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const toast = useToast();
  const { sfx } = useSound();

  useEffect(() => {
    preloadKakao();
    let alive = true;
    void drawShareCard(data).then((c) => {
      if (!alive) return;
      setImg(c.toDataURL('image/png'));
      c.toBlob((b) => alive && setBlob(b), 'image/png');
    });
    return () => {
      alive = false;
    };
    // data는 시트를 열 때 한 번만 그림
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filename = `하늘열다-${data.city}.png`;

  const save = async () => {
    if (!blob) return;
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `${data.city} 오늘 날씨` });
        return;
      } catch {
        /* 취소하면 아래 다운로드로 */
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('이미지를 저장했어요.');
  };

  // 카카오톡: 카드 이미지 + 한 줄 + [창문 열어 보기] 버튼.
  // 내 위치로 연 창문은 위치를 지키려고 동네 링크 대신 첫 화면 링크를 보냄
  const kakao = async () => {
    setSending(true);
    try {
      await shareToKakao({
        title: `${data.city} · ${Math.round(data.temp)}° ${data.desc.split(' · ')[0]}`,
        description: data.line,
        link: link ?? `${location.origin}${location.pathname}`,
        image: blob,
        fileName: filename,
      });
      sfx('chime');
    } catch {
      toast('카카오톡을 열지 못했어요. 잠시 뒤에 다시 해 보거나 링크를 복사해 주세요.');
    } finally {
      setSending(false);
    }
  };

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    sfx('chime');
    toast('링크를 복사했어요. 받는 사람도 같은 창문을 열 수 있어요.');
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="share">
      <header className="sheet-head">
        <span className="kicker">공유</span>
        <h2>오늘의 창문을 보내요</h2>
      </header>
      <div className="share-preview">
        {img ? <img src={img} alt={`${data.city} ${Math.round(data.temp)}° 오늘의 날씨 카드`} /> : <div className="skeleton share-skel" aria-label="카드 그리는 중" />}
      </div>
      <div className="share-actions">
        {kakaoEnabled() && (
          <button type="button" className="kakao-btn" onClick={kakao} disabled={sending}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.9 5.3 4.7 6.7l-1 3.6c-.1.4.3.7.6.5l4.2-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.6 10-8S17.5 3 12 3z" />
            </svg>
            {sending ? '여는 중…' : '카카오톡으로 보내기'}
          </button>
        )}
        <MagnetButton onClick={save} disabled={!blob}>
          이미지로 저장
        </MagnetButton>
        <MagnetButton variant="ghost" onClick={copy} disabled={!link} aria-live="polite">
          {copied ? '복사됨 ✓' : '링크 복사'}
        </MagnetButton>
      </div>
      {!link && <p className="fine">내 위치로 연 창문은 위치를 지키려고 링크로 공유하지 않아요. 이미지는 저장할 수 있어요.</p>}
    </div>
  );
}
