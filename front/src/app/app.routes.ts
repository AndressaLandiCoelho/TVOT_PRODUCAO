// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define as rotas da aplicação e associa cada caminho à respectiva página.
import { Routes } from '@angular/router';
import { authGuard } from '@presentation/core/guards';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('@presentation/pages/login.page').then(module => module.LoginPage),
  },
  {
    path: 'sso/callback',
    loadComponent: () => import('@presentation/pages/othub-callback.page').then(module => module.OthubCallbackPage),
  },
  {
    path: 'player/:token',
    loadComponent: () => import('@presentation/pages/player.page').then(module => module.PlayerPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('@presentation/layout/shell.component').then(module => module.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'calendario' },
      { path: 'inicio', pathMatch: 'full', redirectTo: 'calendario' },
      {
        path: 'calendario',
        loadComponent: () => import('@presentation/pages/calendar.page').then(module => module.CalendarPage),
      },
      {
        path: 'publicacoes',
        loadComponent: () => import('@presentation/pages/publications.page').then(module => module.PublicationsPage),
      },
      {
        path: 'programacao',
        loadComponent: () => import('@presentation/pages/programs.page').then(module => module.ProgramsPage),
      },
      {
        path: 'programacao/nova',
        loadComponent: () => import('@presentation/pages/create-program.page').then(module => module.CreateProgramPage),
      },
      {
        path: 'relatorios',
        loadComponent: () => import('@presentation/pages/reports.page').then(module => module.ReportsPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
