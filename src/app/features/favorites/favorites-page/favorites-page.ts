import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../../core/services/favorites.service';
import { CharacterCard } from '../../../shared/character-card/character-card';
import { EmptyState } from '../../../shared/empty-state/empty-state';

/** Página con los personajes guardados como favoritos. */
@Component({
  selector: 'app-favorites-page',
  imports: [RouterLink, CharacterCard, EmptyState],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.scss',
})
export class FavoritesPage {
  private readonly favoritesService = inject(FavoritesService);

  /** Favoritos actuales, sincronizados con LocalStorage. */
  protected readonly favorites = this.favoritesService.favorites;

  /** Marca el detalle para que el regreso vuelva a esta sección. */
  protected readonly detailQueryParams = { origen: 'favoritos' };
}
