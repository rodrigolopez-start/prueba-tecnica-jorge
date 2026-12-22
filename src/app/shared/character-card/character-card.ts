import { Component, computed, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { Character, CharacterStatus } from '../../core/models/character.model';
import { FavoriteButton } from '../favorite-button/favorite-button';

/** Tarjeta reutilizable con imagen, nombre, especie y estado. */
@Component({
  selector: 'app-character-card',
  imports: [RouterLink, FavoriteButton],
  templateUrl: './character-card.html',
  styleUrl: './character-card.scss',
})
export class CharacterCard {
  /** Personaje que se muestra en la tarjeta. */
  readonly character = input.required<Character>();

  /** Parámetros extra para que el detalle sepa desde qué sección se abrió. */
  readonly detailQueryParams = input<Params>({});

  /**
   * Estrategia de carga de la imagen.
   * `eager` para las tarjetas visibles al entrar; `lazy` para las que quedan fuera de pantalla.
   */
  readonly imageLoading = input<'eager' | 'lazy'>('lazy');

  /** Marca la imagen principal de la vista para que el navegador la pida antes. */
  readonly imagePriority = input(false);

  /** Conserva página y filtros del listado cuando no hay parámetros propios. */
  protected readonly queryParamsHandling = computed(() =>
    Object.keys(this.detailQueryParams()).length > 0 ? '' : 'preserve',
  );

  /** Traduce el estado de la API a una etiqueta en español. */
  protected statusLabel(status: CharacterStatus): string {
    switch (status) {
      case 'Alive':
        return 'Vivo';
      case 'Dead':
        return 'Muerto';
      default:
        return 'Desconocido';
    }
  }
}
