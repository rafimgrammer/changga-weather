import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 해시 라우터를 쓰므로 base를 상대 경로로 두면 어떤 정적 호스팅(하위 폴더 포함)에서도 동작합니다.
export default defineConfig({
  base: './',
  plugins: [react()],
});
