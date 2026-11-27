import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Zelo: cuide da sua cidade junto com quem mora nela',
    data: { description: 'Registre buraco, poste apagado ou lixo acumulado com foto e local, junte o apoio dos vizinhos e acompanhe até resolver. Gratuito, para Android.' },
    loadComponent: () => import('./home/home').then((m) => m.Home),
  },
  {
    path: 'recursos',
    title: 'Recursos: tudo o que o Zelo faz · Zelo',
    data: { description: 'Conta, registro com e sem foto, apoios, resposta dos órgãos, votação da solução, moderação, privacidade e acessibilidade: cada recurso do Zelo explicado.' },
    loadComponent: () => import('./recursos/recursos').then((m) => m.Recursos),
  },
  {
    path: 'privacidade',
    title: 'Política de privacidade e termos de uso · Zelo',
    data: { description: 'O mesmo texto e a mesma versão da política de privacidade e dos termos de uso mostrados no app Zelo.' },
    loadComponent: () => import('./privacy/privacy').then((m) => m.Privacy),
  },
  {
    path: '**',
    title: 'Página não encontrada · Zelo',
    loadComponent: () => import('./not-found').then((m) => m.NotFound),
  },
];
