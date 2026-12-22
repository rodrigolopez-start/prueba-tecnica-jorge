import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Encabezado principal con el título y la navegación. */
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {}
