import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Zelo: cuide da sua cidade junto com quem mora nela',
    loadComponent: () => import('./home/home').then((m) => m.Home),
  },
  {
    path: 'privacidade',
    title: 'Política de privacidade e termos de uso · Zelo',
    loadComponent: () => import('./privacy/privacy').then((m) => m.Privacy),
  },
  { path: '**', redirectTo: '' },
];
