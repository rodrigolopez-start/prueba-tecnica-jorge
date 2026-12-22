import { Component, input } from '@angular/core';
import { Character, CharacterStatus } from '../../core/models/character.model';

/** Tarjeta reutilizable con imagen, nombre, especie y estado. */
@Component({
  selector: 'app-character-card',
  templateUrl: './character-card.html',
  styleUrl: './character-card.scss',
})
export class CharacterCard {
  /** Personaje que se muestra en la tarjeta. */
  readonly character = input.required<Character>();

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
