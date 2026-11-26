/**
 * 메인 창문의 "김 서린 정도" 마스크를 공유 이미지와 나눠 쓰기 위한 작은 보관함
 * - 검정(불투명) = 김이 서린 곳, 투명 = 닦였거나 손가락으로 쓴 곳
 * - FogWipe가 화면에 있을 때만 들어 있음
 */
let mask: HTMLCanvasElement | null = null;

export const setFogMask = (c: HTMLCanvasElement | null) => {
  mask = c;
};
export const getFogMask = () => mask;

/** 마스크에 닦인(쓴) 자리가 조금이라도 있는지 */
export function fogHasWriting(c: HTMLCanvasElement) {
  const d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data;
  let clear = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 128) clear++;
  return clear / (d.length / 4) > 0.01;
}
