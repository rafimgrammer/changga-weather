import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Suspense } from 'react';
import ErrorBoundary from './app/error';
import RootLayout from './app/layout';
import Loading from './app/loading';
import NotFound from './app/not-found';
import { useLocation } from './router/router';
import { match } from './router/routes';

export default function App() {
  const loc = useLocation();
  const m = match(loc.path);
  const Page = m?.route.Component;

  return (
    <MotionConfig reducedMotion="user">
      <RootLayout>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={loc.key.split('?')[0] + (loc.query.get('id') ?? '')}
            className="route"
            initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
          >
            <ErrorBoundary resetKey={loc.key}>
              <Suspense fallback={<Loading />}>{Page ? <Page params={m!.params} query={loc.query} /> : <NotFound />}</Suspense>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </RootLayout>
    </MotionConfig>
  );
}
