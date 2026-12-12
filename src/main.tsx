import { hydrateRoot, createRoot } from 'react-dom/client';
import { App } from './App';
import 'virtual:journal-brand.css';
import './styles.css';
import './landing.css';
const root=document.getElementById('root')!;
const app=<App path={window.location.pathname}/>;
if(root.hasChildNodes())hydrateRoot(root,app);else createRoot(root).render(app);
import './orbit.css';
