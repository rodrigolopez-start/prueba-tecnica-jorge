import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Character } from '../../../core/models/character.model';
import { CharacterService } from '../../../core/services/character.service';
import { CharacterCard } from '../../../shared/character-card/character-card';

/** Página con el listado de personajes de la primera página de la API. */
@Component({
  selector: 'app-character-list',
  imports: [CharacterCard],
  templateUrl: './character-list.html',
  styleUrl: './character-list.scss',
})
export class CharacterList {
  private readonly characterService = inject(CharacterService);

  /** Personajes de la página actual. */
  protected readonly characters = signal<Character[]>([]);

  /** Indica si la consulta inicial sigue en curso. */
  protected readonly loading = signal(true);

  /** Mensaje de error si la consulta falla. */
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.characterService
      .getCharacters({ page: 1 })
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (response) => {
          this.characters.set(response.results);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('No se pudo cargar el listado de personajes.');
          this.loading.set(false);
        },
      });
  }
}
