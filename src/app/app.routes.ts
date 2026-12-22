import { Routes } from '@angular/router';

/**
 * Rutas de la aplicación.
 * Cada pantalla se carga bajo demanda para no incluirla en el bundle inicial.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'characters' },
  {
    path: 'characters',
    loadComponent: () =>
      import('./features/characters/character-list/character-list').then(
        (module) => module.CharacterList,
      ),
  },
  {
    path: 'characters/:id',
    loadComponent: () =>
      import('./features/characters/character-detail/character-detail').then(
        (module) => module.CharacterDetail,
      ),
  },
  {
    path: 'favorites',
    loadComponent: () =>
      import('./features/favorites/favorites-page/favorites-page').then(
        (module) => module.FavoritesPage,
      ),
  },
];
