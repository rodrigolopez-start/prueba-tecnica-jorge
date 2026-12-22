import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  of,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import {
  Character,
  CharacterStatusFilter,
  PageInfo,
} from '../../../core/models/character.model';
import { CharacterService } from '../../../core/services/character.service';
import { CharacterCard } from '../../../shared/character-card/character-card';
import { EmptyState } from '../../../shared/empty-state/empty-state';
import { ErrorState } from '../../../shared/error-state/error-state';
import { LoadingSpinner } from '../../../shared/loading-spinner/loading-spinner';

/** Criterios actuales del listado: página, nombre y estado. */
interface CharacterQuery {
  page: number;
  name: string;
  status: CharacterStatusFilter | '';
}

/** Página con el listado paginado, búsqueda y filtro de personajes. */
@Component({
  selector: 'app-character-list',
  imports: [CharacterCard, EmptyState, ErrorState, LoadingSpinner],
  templateUrl: './character-list.html',
  styleUrl: './character-list.scss',
})
export class CharacterList {
  private readonly characterService = inject(CharacterService);
  private readonly queryRequests = new Subject<CharacterQuery>();
  private readonly nameInput = new Subject<string>();

  /** Personajes de la página actual. */
  protected readonly characters = signal<Character[]>([]);

  /** Página que se está mostrando. */
  protected readonly currentPage = signal(1);

  /** Texto visible del campo de búsqueda. */
  protected readonly nameDraft = signal('');

  /** Nombre ya aplicado a la consulta, después del debounce. */
  protected readonly nameFilter = signal('');

  /** Estado seleccionado. Vacío significa todos. */
  protected readonly statusFilter = signal<CharacterStatusFilter | ''>('');

  /** Metadatos de paginación devueltos por la API. */
  protected readonly pageInfo = signal<PageInfo | null>(null);

  /** Indica si hay una consulta en curso. */
  protected readonly loading = signal(true);

  /** Mensaje de error si la consulta falla. */
  protected readonly error = signal<string | null>(null);

  /** Total de páginas informado por la API. */
  protected readonly totalPages = computed(() => this.pageInfo()?.pages ?? 0);

  /** Indica si existe una página anterior. */
  protected readonly hasPrevious = computed(() => this.pageInfo()?.prev != null);

  /** Indica si existe una página siguiente. */
  protected readonly hasNext = computed(() => this.pageInfo()?.next != null);

  constructor() {
    this.nameInput
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((name) => {
        this.nameFilter.set(name);
        this.currentPage.set(1);
        this.emitQuery();
      });

    this.queryRequests
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((query) =>
          this.characterService
            .getCharacters({
              page: query.page,
              name: query.name || undefined,
              status: query.status || undefined,
            })
            .pipe(
              catchError((error: HttpErrorResponse) => {
                // La API responde 404 cuando ningún personaje coincide con el filtro.
                if (error.status === 404) {
                  return of({
                    info: { count: 0, pages: 0, next: null, prev: null },
                    results: [],
                  });
                }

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

    this.emitQuery();
  }

  /** Actualiza el texto de búsqueda y espera a que el usuario deje de escribir. */
  protected onNameInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.nameDraft.set(value);
    this.nameInput.next(value.trim());
  }

  /** Aplica el filtro de estado y vuelve a la primera página. */
  protected onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as CharacterStatusFilter | '';
    this.statusFilter.set(value);
    this.currentPage.set(1);
    this.emitQuery();
  }

  /** Vuelve a pedir el listado con los filtros y la página actuales. */
  protected retry(): void {
    this.emitQuery();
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
    this.emitQuery();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Envía la combinación actual de página y filtros. */
  private emitQuery(): void {
    this.queryRequests.next({
      page: this.currentPage(),
      name: this.nameFilter(),
      status: this.statusFilter(),
    });
  }
}
