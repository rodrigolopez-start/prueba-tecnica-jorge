import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crear la aplicación', () => {
    const fixture = TestBed.createComponent(App);
    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=1').flush({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe mostrar el título', async () => {
    const fixture = TestBed.createComponent(App);
    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=1').flush({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Explorador de Rick and Morty',
    );
  });

  it('debe mostrar el total de personajes cuando la API responde', async () => {
    const fixture = TestBed.createComponent(App);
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
          image: '',
          episode: [],
          url: '',
          created: '',
        },
      ],
    });
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('La API respondió con 826 personajes.');
    expect(compiled.textContent).toContain('Rick Sanchez');
  });
});
