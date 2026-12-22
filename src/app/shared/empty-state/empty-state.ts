import { Component, input } from '@angular/core';

/** Estado vacío reutilizable cuando no hay resultados. */
@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
})
export class EmptyState {
  /** Título principal del estado vacío. */
  readonly title = input('No hay resultados.');

  /** Texto de apoyo para orientar al usuario. */
  readonly description = input('');
}
