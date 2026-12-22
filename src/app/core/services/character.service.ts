import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Character,
  CharacterFilters,
  CharacterListResponse,
} from '../models/character.model';

/** URL base del recurso de personajes. */
const CHARACTER_API_URL = 'https://rickandmortyapi.com/api/character';

/**
 * Consume la API pública de Rick and Morty.
 * Expone el listado paginado y el detalle de un personaje.
 */
@Injectable({
  providedIn: 'root',
})
export class CharacterService {
  private readonly http = inject(HttpClient);

  /**
   * Obtiene una página de personajes.
   * Los filtros de nombre y estado se envían como query params cuando existen.
   */
  getCharacters(filters: CharacterFilters = {}): Observable<CharacterListResponse> {
    let params = new HttpParams();

    if (filters.page) {
      params = params.set('page', filters.page);
    }

    if (filters.name?.trim()) {
      params = params.set('name', filters.name.trim());
    }

    if (filters.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get<CharacterListResponse>(CHARACTER_API_URL, { params });
  }

  /** Obtiene el detalle de un personaje por su identificador. */
  getCharacterById(id: number): Observable<Character> {
    return this.http.get<Character>(`${CHARACTER_API_URL}/${id}`);
  }
}
