import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Character, CharacterListResponse } from '../models/character.model';
import { CharacterService } from './character.service';

describe('CharacterService', () => {
  let service: CharacterService;
  let httpMock: HttpTestingController;

  const listResponse: CharacterListResponse = {
    info: {
      count: 826,
      pages: 42,
      next: 'https://rickandmortyapi.com/api/character?page=2',
      prev: null,
    },
    results: [],
  };

  const character: Character = {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com/api/location/1' },
    location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    episode: ['https://rickandmortyapi.com/api/episode/1'],
    url: 'https://rickandmortyapi.com/api/character/1',
    created: '2017-11-04T18:48:46.250Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(CharacterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe solicitar el listado de personajes', () => {
    service.getCharacters().subscribe((response) => {
      expect(response.info.count).toBe(826);
    });

    const request = httpMock.expectOne('https://rickandmortyapi.com/api/character');
    expect(request.request.method).toBe('GET');
    request.flush(listResponse);
  });

  it('debe enviar página, nombre y estado como parámetros', () => {
    service
      .getCharacters({ page: 2, name: '  rick  ', status: 'alive' })
      .subscribe();

    const request = httpMock.expectOne(
      (req) =>
        req.url === 'https://rickandmortyapi.com/api/character' &&
        req.params.get('page') === '2' &&
        req.params.get('name') === 'rick' &&
        req.params.get('status') === 'alive',
    );

    expect(request.request.method).toBe('GET');
    request.flush(listResponse);
  });

  it('debe solicitar el detalle de un personaje por id', () => {
    service.getCharacterById(1).subscribe((response) => {
      expect(response.name).toBe('Rick Sanchez');
    });

    const request = httpMock.expectOne('https://rickandmortyapi.com/api/character/1');
    expect(request.request.method).toBe('GET');
    request.flush(character);
  });
});
