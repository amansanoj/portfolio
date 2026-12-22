import { hydrateRoot, createRoot } from 'react-dom/client';
import { loadApp } from './App';
import { warmImages } from './lib/image-preload';
// Prerendered pages need these styles before JS loads, even without hydration.
import './components/journal-pages.css';
import './components/projects.css';
import './components/collection.css';
import './components/reactbits/LogoLoop.css';
import './components/reactbits/VariableProximity.css';
import 'virtual:journal-brand.css';
import './styles.css';
import './landing.css';
import './orbit.css';
import './identity.css';
import './motion.css';

// Only project detail navigation can have matching project artwork.
const projectDetail = /^\/projects\/[^/]+\/?$/;
window.addEventListener('pageswap', event => {
  const to = event.activation?.entry?.url;
  if (!to || !(projectDetail.test(location.pathname) || projectDetail.test(new URL(to).pathname))) {
    event.viewTransition?.skipTransition();
  }
});

const root = document.getElementById('root')!;
// Route chunks can import shared bindings from this entry. Finish evaluating
// the entry before waiting on them to avoid an async module cycle.
loadApp(window.location.pathname).then(app => {
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
  // The prerendered page starts image requests before JavaScript. Give a
  // client-only render a frame to mount before collecting its images, too.
  requestAnimationFrame(() => requestAnimationFrame(() => void warmImages()));
});
