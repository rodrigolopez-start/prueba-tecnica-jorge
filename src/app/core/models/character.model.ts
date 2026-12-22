/** Estado de un personaje según la API. */
export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

/** Género de un personaje según la API. */
export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown';

/** Valores aceptados por el filtro `status` de la API. */
export type CharacterStatusFilter = 'alive' | 'dead' | 'unknown';

/** Ubicación resumida (origen o última ubicación conocida). */
export interface CharacterLocation {
  name: string;
  url: string;
}

/** Personaje devuelto por la API de Rick and Morty. */
export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: CharacterGender;
  origin: CharacterLocation;
  location: CharacterLocation;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

/** Metadatos de paginación de un listado. */
export interface PageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

/** Respuesta paginada del listado de personajes. */
export interface CharacterListResponse {
  info: PageInfo;
  results: Character[];
}

/** Filtros opcionales para consultar el listado de personajes. */
export interface CharacterFilters {
  page?: number;
  name?: string;
  status?: CharacterStatusFilter;
}
