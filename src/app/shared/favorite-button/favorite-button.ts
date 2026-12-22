import { Component, computed, inject, input } from '@angular/core';
import { Character } from '../../core/models/character.model';
import { FavoritesService } from '../../core/services/favorites.service';

/** Botón reutilizable para agregar o quitar un personaje de favoritos. */
@Component({
  selector: 'app-favorite-button',
  templateUrl: './favorite-button.html',
  styleUrl: './favorite-button.scss',
})
export class FavoriteButton {
  private readonly favoritesService = inject(FavoritesService);

  /** Personaje cuyo estado de favorito se controla. */
  readonly character = input.required<Character>();

  /** Muestra el texto junto al icono, útil en la pantalla de detalle. */
  readonly showLabel = input(false);

  /** Indica si el personaje actual ya está en favoritos. */
  protected readonly isFavorite = computed(() => {
    this.favoritesService.favorites();
    return this.favoritesService.isFavorite(this.character().id);
  });

  /** Nombre accesible único para no repetir el mismo botón en el listado. */
  protected readonly accessibleName = computed(() => {
    const action = this.isFavorite() ? 'Quitar de favoritos' : 'Agregar a favoritos';
    return `${action}: ${this.character().name}`;
  });

  /** Texto visible cuando el botón no es solo un icono. */
  protected readonly visibleLabel = computed(() =>
    this.isFavorite() ? 'Quitar de favoritos' : 'Agregar a favoritos',
  );

  /** Alterna el personaje entre favorito y no favorito. */
  protected toggle(): void {
    this.favoritesService.toggleFavorite(this.character());
  }
}
