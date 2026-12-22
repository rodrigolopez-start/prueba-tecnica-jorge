import { Injectable, signal } from '@angular/core';
import { Character } from '../models/character.model';

/** Clave usada para persistir favoritos en el navegador. */
const FAVORITES_STORAGE_KEY = 'rick-and-morty-favorites';

/**
 * Gestiona los personajes favoritos.
 * Evita duplicados por `id` y conserva el listado en LocalStorage.
 */
@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private readonly favoritesState = signal<Character[]>(this.readFromStorage());

  /** Listado actual de favoritos. */
  readonly favorites = this.favoritesState.asReadonly();

  /** Indica si un personaje ya está en favoritos. */
  isFavorite(id: number): boolean {
    return this.favoritesState().some((character) => character.id === id);
  }

  /** Agrega un personaje si todavía no estaba guardado. */
  addFavorite(character: Character): void {
    if (this.isFavorite(character.id)) {
      return;
    }

    this.persist([...this.favoritesState(), character]);
  }

  /** Quita un personaje de favoritos por su identificador. */
  removeFavorite(id: number): void {
    this.persist(this.favoritesState().filter((character) => character.id !== id));
  }

  /** Agrega o quita el personaje según su estado actual. */
  toggleFavorite(character: Character): void {
    if (this.isFavorite(character.id)) {
      this.removeFavorite(character.id);
      return;
    }

    this.addFavorite(character);
  }

  /** Actualiza el estado en memoria y lo guarda en LocalStorage. */
  private persist(favorites: Character[]): void {
    this.favoritesState.set(favorites);
    this.writeToStorage(favorites);
  }

  /** Recupera los favoritos guardados; si el dato es inválido, inicia vacío. */
  private readFromStorage(): Character[] {
    try {
      const rawValue = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!rawValue) {
        return [];
      }

      const parsed: unknown = JSON.parse(rawValue);
      if (!Array.isArray(parsed)) {
        return [];
      }

      const uniqueFavorites: Character[] = [];
      for (const item of parsed) {
        if (!this.isStoredCharacter(item)) {
          continue;
        }

        if (uniqueFavorites.some((character) => character.id === item.id)) {
          continue;
        }

        uniqueFavorites.push(item);
      }

      return uniqueFavorites;
    } catch {
      return [];
    }
  }

  /** Guarda el listado; si LocalStorage no está disponible, solo queda en memoria. */
  private writeToStorage(favorites: Character[]): void {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // El listado en memoria sigue siendo válido aunque falle el almacenamiento.
    }
  }

  /** Comprueba que un valor persistido tenga la forma mínima de un personaje. */
  private isStoredCharacter(value: unknown): value is Character {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Partial<Character>;
    return typeof candidate.id === 'number' && typeof candidate.name === 'string';
  }
}
