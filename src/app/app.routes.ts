import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'calendario', pathMatch: 'full' },
  {
    path: 'calendario',
    loadComponent: () =>
      import('./components/calendario/calendario.component').then(m => m.CalendarioComponent),
  },
  {
    path: 'alumnos',
    loadComponent: () =>
      import('./components/alumnos/alumnos.component').then(m => m.AlumnosComponent),
  },
  {
    path: 'tutores',
    loadComponent: () =>
      import('./components/tutores/tutores.component').then(m => m.TutoresComponent),
  },
  {
    path: 'personas-autorizadas',
    loadComponent: () =>
      import('./components/personas-autorizadas/personas-autorizadas.component').then(
        m => m.PersonasAutorizadasComponent,
      ),
  },
  {
    path: 'pagos',
    loadComponent: () =>
      import('./components/pagos/pagos.component').then(m => m.PagosComponent),
  },
  { path: '**', redirectTo: 'calendario' },
];
