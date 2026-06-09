import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { useStore } from './data/store';
import './styles/global.css';

function Root() {
  const init = useStore(s => s.init);
  useEffect(() => { init(); }, [init]);
  return <App />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
