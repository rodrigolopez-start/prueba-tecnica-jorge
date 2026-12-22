import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, Subject, switchMap, tap } from 'rxjs';
import {
  Character,
  CharacterGender,
  CharacterStatus,
} from '../../../core/models/character.model';
import { CharacterService } from '../../../core/services/character.service';
import { EmptyState } from '../../../shared/empty-state/empty-state';
import { ErrorState } from '../../../shared/error-state/error-state';
import { FavoriteButton } from '../../../shared/favorite-button/favorite-button';
import { LoadingSpinner } from '../../../shared/loading-spinner/loading-spinner';

/** Pantalla independiente con el detalle de un personaje. */
@Component({
  selector: 'app-character-detail',
  imports: [RouterLink, EmptyState, ErrorState, FavoriteButton, LoadingSpinner],
  templateUrl: './character-detail.html',
  styleUrl: './character-detail.scss',
})
export class CharacterDetail {
  private readonly characterService = inject(CharacterService);
  private readonly detailRequests = new Subject<number>();

  /** Identificador recibido desde la ruta `/characters/:id`. */
  readonly id = input.required<string>();

  /** Sección de origen, por ejemplo `favoritos`, recibida como query param. */
  readonly origen = input('');

  /** Personaje cargado desde la API. */
  protected readonly character = signal<Character | null>(null);

  /** Indica si la consulta de detalle sigue en curso. */
  protected readonly loading = signal(true);

  /** Mensaje de error si la consulta falla. */
  protected readonly error = signal<string | null>(null);

  /** Indica que el identificador no corresponde a un personaje. */
  protected readonly notFound = signal(false);

  /** Destino del enlace de regreso según la sección de origen. */
  protected readonly backLink = computed(() =>
    this.origen() === 'favoritos' ? '/favorites' : '/characters',
  );

  /** Texto del enlace de regreso. */
  protected readonly backLabel = computed(() =>
    this.origen() === 'favoritos' ? 'Volver a favoritos' : 'Volver al listado',
  );

  /** Conserva página y filtros solo cuando se vuelve al listado. */
  protected readonly preserveListQuery = computed(() => this.origen() !== 'favoritos');

  constructor() {
    this.detailRequests
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
          this.notFound.set(false);
          this.character.set(null);
        }),
        switchMap((characterId) =>
          this.characterService.getCharacterById(characterId).pipe(
            catchError((error: HttpErrorResponse) => {
              if (error.status === 404) {
                this.notFound.set(true);
              } else {
                this.error.set('No se pudo cargar el detalle del personaje.');
              }

              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((character) => {
        this.character.set(character);
        this.loading.set(false);
      });

    effect(() => {
      this.loadCharacter(this.id());
    });
  }

  /** Vuelve a pedir el detalle del personaje actual. */
  protected retry(): void {
    this.loadCharacter(this.id());
  }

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

  /** Traduce el género de la API a una etiqueta en español. */
  protected genderLabel(gender: CharacterGender): string {
    switch (gender) {
      case 'Female':
        return 'Femenino';
      case 'Male':
        return 'Masculino';
      case 'Genderless':
        return 'Sin género';
      default:
        return 'Desconocido';
    }
  }

  /** Valida el id de la ruta y solicita el detalle. */
  private loadCharacter(rawId: string): void {
    const characterId = Number(rawId);

    if (!Number.isInteger(characterId) || characterId <= 0) {
      this.loading.set(false);
      this.character.set(null);
      this.error.set(null);
      this.notFound.set(true);
      return;
    }

    this.detailRequests.next(characterId);
  }
}
