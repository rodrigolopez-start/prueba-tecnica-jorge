import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Character } from '../../../core/models/character.model';
import { CharacterList } from './character-list';

describe('CharacterList', () => {
  let httpMock: HttpTestingController;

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CharacterList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe renderizar las tarjetas de la primera página', async () => {
    const fixture = TestBed.createComponent(CharacterList);

    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=1').flush({
      info: {
        count: 826,
        pages: 42,
        next: 'https://rickandmortyapi.com/api/character?page=2',
        prev: null,
      },
      results: [rick],
    });

    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Personajes');
    expect(compiled.textContent).toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Human');
    expect(compiled.textContent).toContain('Vivo');
    expect(compiled.textContent).toContain('Página 1 de 42');
  });

  it('debe cargar la página siguiente al pulsar Siguiente', async () => {
    const fixture = TestBed.createComponent(CharacterList);

    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=1').flush({
      info: {
        count: 826,
        pages: 42,
        next: 'https://rickandmortyapi.com/api/character?page=2',
        prev: null,
      },
      results: [rick],
    });

    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const nextButton = Array.from(compiled.querySelectorAll('button')).find(
      (button) => button.textContent?.includes('Siguiente'),
    );

    nextButton?.click();
    fixture.detectChanges();

    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=2').flush({
      info: {
        count: 826,
        pages: 42,
        next: 'https://rickandmortyapi.com/api/character?page=3',
        prev: 'https://rickandmortyapi.com/api/character?page=1',
      },
      results: [morty],
    });

    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Morty Smith');
    expect(compiled.textContent).toContain('Página 2 de 42');
    expect(compiled.textContent).not.toContain('Rick Sanchez');
  });
});
