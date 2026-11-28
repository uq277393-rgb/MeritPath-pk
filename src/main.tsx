import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installAdNotificationGuard } from './utils/studyNotifications';

installAdNotificationGuard();

createRoot(document.getElementById('root')!).render(<App />);
