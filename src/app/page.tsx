import { motion } from 'motion/react';
import { CitySearch } from '../components/CitySearch';
import { Window } from '../components/window/Window';
import { useHead } from '../router/router';

/** 첫 화면: 창문을 열 동네 고르기 */
export default function HomePage() {
  useHead('하늘, 열다 · 창문을 열면 오늘이 보여요', '창문을 열면 오늘 날씨에 맞는 옷 · 음악 · 먹을거 · 할 일이 창가에 붙어 있어요. 하늘, 열다.');
  return (
    <div className="page home">
      <Window compact>
        <div className="glass-text home-glass">
          <motion.h1 initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.2 }}>
            하늘, 열다
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            창문을 열면 오늘 입을 옷, 들을 노래,
            <br />
            먹을거와 할 일이 창가에 붙어 있어요.
          </motion.p>
        </div>
      </Window>
      <motion.h2 className="ask" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        어느 동네 창문을 열까요?
      </motion.h2>
      <motion.div initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.55 }}>
        <CitySearch />
      </motion.div>
    </div>
  );
}
