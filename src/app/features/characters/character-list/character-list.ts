import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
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
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly queryRequests = new Subject<CharacterQuery>();
  private readonly nameInput = new Subject<string>();
  private readonly pagePicker = viewChild<ElementRef<HTMLDialogElement>>('pagePicker');
  private closedByFallbackBound = false;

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

  /** Números de página disponibles para la cuadrícula. */
  protected readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1),
  );

  /** Indica si el diálogo para elegir página está abierto. */
  protected readonly pagePickerOpen = signal(false);

  constructor() {
    this.nameInput
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((name) => {
        this.updateListQuery({
          page: 1,
          name,
          status: this.statusFilter(),
        });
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

    // La URL es la fuente de verdad: al volver del detalle se restaura el mismo listado.
    this.route.queryParamMap
      .pipe(
        map((params) => this.readQuery(params)),
        distinctUntilChanged(
          (previous, current) =>
            previous.page === current.page &&
            previous.name === current.name &&
            previous.status === current.status,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((query) => {
        this.closePagePicker();
        this.currentPage.set(query.page);
        this.nameFilter.set(query.name);
        this.nameDraft.set(query.name);
        this.statusFilter.set(query.status);
        this.emitQuery();
      });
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
    this.updateListQuery({
      page: 1,
      name: this.nameFilter(),
      status: value,
    });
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

  /** Abre la cuadrícula para elegir una página. */
  protected openPagePicker(): void {
    const dialog = this.pagePicker()?.nativeElement;
    if (!dialog || this.loading() || this.totalPages() < 1) {
      return;
    }

    this.bindClosedByFallback(dialog);
    if (!dialog.open) {
      this.showPagePicker(dialog);
    }

    this.pagePickerOpen.set(true);
    dialog.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus();
  }

  /** Cierra la cuadrícula de páginas si está abierta. */
  protected closePagePicker(): void {
    const dialog = this.pagePicker()?.nativeElement;
    if (dialog?.open) {
      this.hidePagePicker(dialog);
    }

    this.pagePickerOpen.set(false);
  }

  /** Sincroniza el estado cuando el diálogo se cierra con Esc, atrás o el fondo. */
  protected onPagePickerClose(): void {
    this.pagePickerOpen.set(false);
  }

  /** Cierra el diálogo al pulsar el fondo en navegadores sin `closedby`. */
  protected onPagePickerClick(event: MouseEvent): void {
    const dialog = this.pagePicker()?.nativeElement;
    if (!dialog || event.target !== dialog) {
      return;
    }

    const rect = dialog.getBoundingClientRect();
    const insideDialog =
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom &&
      event.clientX >= rect.left &&
      event.clientX <= rect.right;

    if (!insideDialog) {
      this.hidePagePicker(dialog);
    }
  }

  /** Carga la página elegida en la cuadrícula. */
  protected goToPage(page: number): void {
    this.closePagePicker();

    if (page === this.currentPage() || this.loading()) {
      return;
    }

    if (!Number.isInteger(page) || page < 1 || page > this.totalPages()) {
      return;
    }

    this.loadPage(page);
  }

  /** Actualiza la página en la URL y vuelve al inicio del listado. */
  private loadPage(page: number): void {
    this.updateListQuery({
      page,
      name: this.nameFilter(),
      status: this.statusFilter(),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Escribe página y filtros en la URL para poder recuperarlos después. */
  private updateListQuery(query: CharacterQuery): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        page: query.page > 1 ? query.page : null,
        name: query.name || null,
        status: query.status || null,
      },
    });
  }

  /** Lee y valida los criterios del listado desde la URL. */
  private readQuery(params: ParamMap): CharacterQuery {
    const rawPage = Number(params.get('page'));
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const name = params.get('name')?.trim() ?? '';
    const statusValue = params.get('status') ?? '';
    const status =
      statusValue === 'alive' || statusValue === 'dead' || statusValue === 'unknown'
        ? statusValue
        : '';

    return { page, name, status };
  }

  /** Envía la combinación actual de página y filtros. */
  private emitQuery(): void {
    this.queryRequests.next({
      page: this.currentPage(),
      name: this.nameFilter(),
      status: this.statusFilter(),
    });
  }

  /** Abre el diálogo modal; en entornos sin `showModal` usa el atributo `open`. */
  private showPagePicker(dialog: HTMLDialogElement): void {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      return;
    }

    dialog.setAttribute('open', '');
  }

  /** Cierra el diálogo; en entornos sin `close` quita el atributo `open`. */
  private hidePagePicker(dialog: HTMLDialogElement): void {
    if (typeof dialog.close === 'function') {
      dialog.close();
      return;
    }

    dialog.removeAttribute('open');
    this.pagePickerOpen.set(false);
  }

  /** Activa el cierre al pulsar fuera cuando el navegador no soporta `closedby`. */
  private bindClosedByFallback(dialog: HTMLDialogElement): void {
    if (this.closedByFallbackBound || 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    dialog.addEventListener('click', (event) => this.onPagePickerClick(event));
    this.closedByFallbackBound = true;
  }
}
