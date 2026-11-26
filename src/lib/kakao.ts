/**
 * 카카오톡 공유 (Kakao JavaScript SDK)
 * - 앱 키는 환경 변수 VITE_KAKAO_JS_KEY 로 받음 (.env.local / Netlify 환경 변수)
 * - 카카오 개발자 콘솔 > 앱 > 플랫폼 > Web 에 사이트 도메인을 등록해야 동작함
 * - 공유 카드 이미지를 카카오 서버에 올린 뒤(uploadImage) 피드 메시지로 보냄
 *   이미지 올리기가 실패하면 글자만 있는 메시지로 보냄
 */
const SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js';
const KEY = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined;

interface KakaoLink {
  mobileWebUrl: string;
  webUrl: string;
}
interface KakaoSDK {
  isInitialized(): boolean;
  init(key: string): void;
  Share: {
    uploadImage(opts: { file: File[] }): Promise<{ infos: { original: { url: string } } }>;
    sendDefault(opts: Record<string, unknown>): void;
  };
}
declare global {
  interface Window {
    Kakao?: KakaoSDK;
  }
}

export const kakaoEnabled = () => !!KEY;

let loading: Promise<KakaoSDK> | null = null;

function loadKakao(): Promise<KakaoSDK> {
  if (!KEY) return Promise.reject(new Error('no-key'));
  loading ??= new Promise<KakaoSDK>((resolve, reject) => {
    const ready = () => {
      const K = window.Kakao;
      if (!K) return reject(new Error('sdk-missing'));
      if (!K.isInitialized()) K.init(KEY);
      resolve(K);
    };
    if (window.Kakao) return ready();
    const s = document.createElement('script');
    s.src = SDK_URL;
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.onload = ready;
    s.onerror = () => {
      loading = null;
      reject(new Error('sdk-load-failed'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** 공유 시트를 열 때 미리 불러 두기 (버튼 누를 때 바로 뜨게) */
export const preloadKakao = () => {
  if (KEY) void loadKakao().catch(() => {});
};

export interface KakaoShareData {
  title: string; // "평창읍 · 6° 맑음"
  description: string; // "니트 + 경량 패딩 조끼 · 밤편지 - 아이유"
  link: string; // 받는 사람이 열 주소
  image?: Blob | null; // 공유 카드 PNG
  fileName: string;
}

export async function shareToKakao(d: KakaoShareData) {
  const K = await loadKakao();
  const link: KakaoLink = { mobileWebUrl: d.link, webUrl: d.link };
  let imageUrl: string | null = null;
  if (d.image) {
    try {
      const res = await K.Share.uploadImage({ file: [new File([d.image], d.fileName, { type: 'image/png' })] });
      imageUrl = res.infos.original.url;
    } catch {
      imageUrl = null; // 이미지 없이라도 보냄
    }
  }
  const buttons = [{ title: '창문 열어 보기', link }];
  if (imageUrl) {
    K.Share.sendDefault({
      objectType: 'feed',
      content: { title: d.title, description: d.description, imageUrl, imageWidth: 1080, imageHeight: 1350, link },
      buttons,
    });
  } else {
    K.Share.sendDefault({
      objectType: 'text',
      text: `${d.title}\n${d.description}`,
      link,
      buttons,
    });
  }
}
