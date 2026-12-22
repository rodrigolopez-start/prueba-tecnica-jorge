import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CharacterList } from './character-list';

describe('CharacterList', () => {
  let httpMock: HttpTestingController;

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
      info: { count: 826, pages: 42, next: null, prev: null },
      results: [
        {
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
        },
      ],
    });

    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Personajes');
    expect(compiled.textContent).toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Human');
    expect(compiled.textContent).toContain('Vivo');
  });
});
