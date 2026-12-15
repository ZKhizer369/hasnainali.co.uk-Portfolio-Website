import { renderToString } from 'react-dom/server';
import { App } from './App';
import { LegalPage } from './legal/LegalPage';

export function render() {
  return renderToString(<App />);
}

export function renderLegal() {
  return renderToString(<LegalPage />);
}
