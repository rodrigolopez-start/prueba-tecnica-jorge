import { TestBed } from '@angular/core/testing';
import { Character } from '../models/character.model';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  const storageKey = 'rick-and-morty-favorites';

  const rick: Character = {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth', url: '' },
    location: { name: 'Earth', url: '' },
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    episode: [],
    url: '',
    created: '',
  };

  const morty: Character = {
    ...rick,
    id: 2,
    name: 'Morty Smith',
    image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe agregar un personaje a favoritos', () => {
    const service = TestBed.inject(FavoritesService);

    service.addFavorite(rick);

    expect(service.favorites()).toEqual([rick]);
    expect(service.isFavorite(1)).toBe(true);
  });

  it('debe evitar personajes duplicados', () => {
    const service = TestBed.inject(FavoritesService);

    service.addFavorite(rick);
    service.addFavorite(rick);

    expect(service.favorites()).toEqual([rick]);
  });

  it('debe quitar un personaje de favoritos', () => {
    const service = TestBed.inject(FavoritesService);

    service.addFavorite(rick);
    service.addFavorite(morty);
    service.removeFavorite(1);

    expect(service.favorites()).toEqual([morty]);
    expect(service.isFavorite(1)).toBe(false);
  });

  it('debe alternar el estado de favorito', () => {
    const service = TestBed.inject(FavoritesService);

    service.toggleFavorite(rick);
    expect(service.isFavorite(1)).toBe(true);

    service.toggleFavorite(rick);
    expect(service.isFavorite(1)).toBe(false);
  });

  it('debe persistir los favoritos en LocalStorage', () => {
    const service = TestBed.inject(FavoritesService);

    service.addFavorite(rick);

    expect(JSON.parse(localStorage.getItem(storageKey) ?? '[]')).toEqual([rick]);
  });

  it('debe restaurar los favoritos al crear el servicio', () => {
    localStorage.setItem(storageKey, JSON.stringify([rick, morty]));

    const service = TestBed.inject(FavoritesService);

    expect(service.favorites()).toEqual([rick, morty]);
  });

  it('debe ignorar datos inválidos o duplicados guardados', () => {
    localStorage.setItem(storageKey, JSON.stringify([rick, rick, { foo: 'bar' }]));

    const service = TestBed.inject(FavoritesService);

    expect(service.favorites()).toEqual([rick]);
  });
});
