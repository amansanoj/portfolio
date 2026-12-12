import { hydrateRoot, createRoot } from 'react-dom/client';
import { loadApp } from './App';
// Prerendered pages need these styles before JS loads, even without hydration.
import './components/journal-pages.css';
import './components/projects.css';
import './components/reactbits/LogoLoop.css';
import './components/reactbits/VariableProximity.css';
import 'virtual:journal-brand.css';
import './styles.css';
import './landing.css';
import './orbit.css';

const root = document.getElementById('root')!;
const app = await loadApp(window.location.pathname);
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
