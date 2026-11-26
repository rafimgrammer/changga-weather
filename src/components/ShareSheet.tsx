import { useEffect, useState } from 'react';
import { useSound } from '../context/SoundContext';
import { useToast } from '../context/ToastContext';
import { drawShareCard, type ShareCardData } from '../lib/shareImage';
import { MagnetButton } from './ui';

/** 공유: 오늘의 날씨 카드 이미지 저장 · 링크 복사 */
export function ShareSheet({ data, link }: { data: ShareCardData; link: string | null }) {
  const [img, setImg] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const { sfx } = useSound();

  useEffect(() => {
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
