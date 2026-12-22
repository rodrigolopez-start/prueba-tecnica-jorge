import { Routes } from '@angular/router';
import { CharacterList } from './features/characters/character-list/character-list';
import { FavoritesPage } from './features/favorites/favorites-page/favorites-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'characters' },
  { path: 'characters', component: CharacterList },
  { path: 'favorites', component: FavoritesPage },
];
