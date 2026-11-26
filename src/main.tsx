import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ParticlesProvider } from './context/ParticlesContext';
import { SkyProvider } from './context/SkyContext';
import { SoundProvider } from './context/SoundContext';
import { ToastProvider } from './context/ToastContext';
import { RouterProvider } from './router/router';
// 한글 웹폰트는 직접 들고 다님 (외부 CDN 없이, 필요한 글자 묶음만 그때그때 받음)
import '@fontsource/gowun-batang/400.css';
import '@fontsource/gowun-batang/700.css';
import '@fontsource/jua/400.css';
import '@fontsource/ibm-plex-sans-kr/200.css';
import '@fontsource/ibm-plex-sans-kr/400.css';
import '@fontsource/ibm-plex-sans-kr/600.css';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <SkyProvider>
        <ParticlesProvider>
          <SoundProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </SoundProvider>
        </ParticlesProvider>
      </SkyProvider>
    </RouterProvider>
  </StrictMode>,
);
