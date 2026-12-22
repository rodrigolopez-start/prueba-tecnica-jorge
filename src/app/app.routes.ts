import { Routes } from '@angular/router';
import { CharacterDetail } from './features/characters/character-detail/character-detail';
import { CharacterList } from './features/characters/character-list/character-list';
import { FavoritesPage } from './features/favorites/favorites-page/favorites-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'characters' },
  { path: 'characters', component: CharacterList },
  { path: 'characters/:id', component: CharacterDetail },
  { path: 'favorites', component: FavoritesPage },
];
