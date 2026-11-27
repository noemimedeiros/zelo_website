import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Ao recarregar, o navegador devolveria a página no meio da rolagem, com as animações
// de entrada já passadas. Quem cuida da posição é o roteador (voltar/avançar).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
