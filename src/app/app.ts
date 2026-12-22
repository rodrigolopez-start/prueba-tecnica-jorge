import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CharacterService } from './core/services/character.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly characterService = inject(CharacterService);

  /** Título visible de la aplicación. */
  protected readonly title = signal('Explorador de Rick and Morty');

  /** Indica si la consulta temporal a la API sigue en curso. */
  protected readonly loading = signal(true);

  /** Mensaje de error si la consulta temporal falla. */
  protected readonly error = signal<string | null>(null);

  /** Total de personajes informado por la API. */
  protected readonly total = signal(0);

  /** Nombres de los primeros personajes, solo para verificar el consumo. */
  protected readonly previewNames = signal<string[]>([]);

  constructor() {
    // Comprobación temporal del paso 2: confirma que el servicio obtiene datos reales.
    this.characterService
      .getCharacters({ page: 1 })
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (response) => {
          this.total.set(response.info.count);
          this.previewNames.set(response.results.slice(0, 5).map((character) => character.name));
          this.loading.set(false);
        },
        error: () => {
          this.error.set('No se pudo consultar la API de Rick and Morty.');
          this.loading.set(false);
        },
      });
  }
}
