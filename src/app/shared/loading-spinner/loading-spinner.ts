import { Component, input } from '@angular/core';

/** Indicador de carga reutilizable. */
@Component({
  selector: 'app-loading-spinner',
  templateUrl: './loading-spinner.html',
  styleUrl: './loading-spinner.scss',
})
export class LoadingSpinner {
  /** Texto accesible y visible mientras se espera la respuesta. */
  readonly message = input('Cargando...');
}
