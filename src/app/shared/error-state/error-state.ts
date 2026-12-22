import { Component, input, output } from '@angular/core';

/** Estado de error reutilizable con acción de reintento. */
@Component({
  selector: 'app-error-state',
  templateUrl: './error-state.html',
  styleUrl: './error-state.scss',
})
export class ErrorState {
  /** Mensaje que se muestra al usuario. */
  readonly message = input('Ocurrió un error.');

  /** Se emite cuando el usuario pide reintentar la operación. */
  readonly retry = output<void>();
}
