import {createRoot} from 'react-dom/client';import App from './App';import './styles.css';import './lib/forms.css';import './polish.css';import './ui1.css';import './ui2.css';import './ui4.css';import './ui5.css';import './ui6.css';import './final.css';import './polish2.css';import {initA11y} from './features/shell/ui5';import {getTheme,applyTheme} from './features/shell/ui6';import {loadUi,applyUi} from './lib/ui';
import {watchUpdate} from './lib/update';import {initTips} from './lib/tip';
applyTheme(getTheme());applyUi(loadUi());watchUpdate();initTips();
createRoot(document.getElementById('root')!).render(<App/>);
initA11y();
