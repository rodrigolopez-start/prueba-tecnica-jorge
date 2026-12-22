import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, Subject, switchMap, tap } from 'rxjs';
import { Character, PageInfo } from '../../../core/models/character.model';
import { CharacterService } from '../../../core/services/character.service';
import { CharacterCard } from '../../../shared/character-card/character-card';

/** Página con el listado paginado de personajes. */
@Component({
  selector: 'app-character-list',
  imports: [CharacterCard],
  templateUrl: './character-list.html',
  styleUrl: './character-list.scss',
})
export class CharacterList {
  private readonly characterService = inject(CharacterService);
  private readonly pageRequests = new Subject<number>();

  /** Personajes de la página actual. */
  protected readonly characters = signal<Character[]>([]);

  /** Página que se está mostrando. */
  protected readonly currentPage = signal(1);

  /** Metadatos de paginación devueltos por la API. */
  protected readonly pageInfo = signal<PageInfo | null>(null);

  /** Indica si hay una consulta en curso. */
  protected readonly loading = signal(true);

  /** Mensaje de error si la consulta falla. */
  protected readonly error = signal<string | null>(null);

  /** Total de páginas informado por la API. */
  protected readonly totalPages = computed(() => this.pageInfo()?.pages ?? 0);

  /** Indica si existe una página anterior. */
  protected readonly hasPrevious = computed(() => this.pageInfo()?.prev !== null);

  /** Indica si existe una página siguiente. */
  protected readonly hasNext = computed(() => this.pageInfo()?.next !== null);

  constructor() {
    this.pageRequests
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((page) =>
          this.characterService.getCharacters({ page }).pipe(
            catchError(() => {
              this.error.set('No se pudo cargar el listado de personajes.');
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        if (response) {
          this.characters.set(response.results);
          this.pageInfo.set(response.info);
        } else {
          this.characters.set([]);
          this.pageInfo.set(null);
        }

        this.loading.set(false);
      });

    this.pageRequests.next(1);
  }

  /** Carga la página anterior si la API indica que existe. */
  protected goToPrevious(): void {
    if (!this.hasPrevious() || this.loading()) {
      return;
    }

    this.loadPage(this.currentPage() - 1);
  }

  /** Carga la página siguiente si la API indica que existe. */
  protected goToNext(): void {
    if (!this.hasNext() || this.loading()) {
      return;
    }

    this.loadPage(this.currentPage() + 1);
  }

  /** Solicita una página concreta y vuelve al inicio del listado. */
  private loadPage(page: number): void {
    this.currentPage.set(page);
    this.pageRequests.next(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
