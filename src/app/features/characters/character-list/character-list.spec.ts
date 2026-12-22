import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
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

  const firstPage = {
    info: {
      count: 826,
      pages: 42,
      next: 'https://rickandmortyapi.com/api/character?page=2',
      prev: null,
    },
    results: [rick],
  };

  const secondPage = {
    info: {
      count: 826,
      pages: 42,
      next: 'https://rickandmortyapi.com/api/character?page=3',
      prev: 'https://rickandmortyapi.com/api/character?page=1',
    },
    results: [morty],
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CharacterList],
      providers: [
        provideRouter([{ path: 'characters', component: CharacterList }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  /** Espera a que el listado pida una página y responde con el cuerpo indicado. */
  async function flushCharacters(
    fixture: { detectChanges(): void; whenStable(): Promise<unknown> },
    expectedUrl: string,
    body: object,
  ): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    httpMock.expectOne(expectedUrl).flush(body);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('debe renderizar las tarjetas de la primera página', async () => {
    const fixture = TestBed.createComponent(CharacterList);
    await flushCharacters(
      fixture,
      'https://rickandmortyapi.com/api/character?page=1',
      firstPage,
    );

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Personajes');
    expect(compiled.textContent).toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Human');
    expect(compiled.textContent).toContain('Vivo');
    expect(compiled.textContent).toContain('Página 1 de 42');
  });

  it('debe priorizar las primeras imágenes y diferir las que quedan fuera de la vista inicial', async () => {
    const characters = Array.from({ length: 7 }, (_, index) => ({
      ...rick,
      id: index + 1,
      name: `Personaje ${index + 1}`,
      image: `https://rickandmortyapi.com/api/character/avatar/${index + 1}.jpeg`,
    }));

    const fixture = TestBed.createComponent(CharacterList);
    await flushCharacters(
      fixture,
      'https://rickandmortyapi.com/api/character?page=1',
      {
        info: { count: 7, pages: 1, next: null, prev: null },
        results: characters,
      },
    );

    const images = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('img'),
    );

    expect(images[0]?.getAttribute('loading')).toBe('eager');
    expect(images[0]?.getAttribute('fetchpriority')).toBe('high');
    expect(images[5]?.getAttribute('loading')).toBe('eager');
    expect(images[5]?.getAttribute('fetchpriority')).toBeNull();
    expect(images[6]?.getAttribute('loading')).toBe('lazy');
    expect(images[6]?.getAttribute('fetchpriority')).toBeNull();
  });

  it('debe cargar la página indicada en la URL', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/characters?page=2', CharacterList);

    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=2').flush(secondPage);
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('Morty Smith');
    expect(harness.routeNativeElement?.textContent).toContain('Página 2 de 42');
  });

  it('debe ir directo a una página elegida en la cuadrícula', async () => {
    const fixture = TestBed.createComponent(CharacterList);
    await flushCharacters(
      fixture,
      'https://rickandmortyapi.com/api/character?page=1',
      firstPage,
    );

    const compiled = fixture.nativeElement as HTMLElement;
    const pageButton = Array.from(compiled.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Página 1 de 42'),
    );

    pageButton?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const dialog = compiled.querySelector('dialog');
    expect(dialog?.open).toBe(true);
    expect(dialog?.textContent).toContain('Elige una página');

    const targetPage = Array.from(dialog?.querySelectorAll('button') ?? []).find(
      (button) => button.getAttribute('aria-label') === 'Ir a la página 40',
    );
    targetPage?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=40').flush({
      info: {
        count: 826,
        pages: 42,
        next: 'https://rickandmortyapi.com/api/character?page=41',
        prev: 'https://rickandmortyapi.com/api/character?page=39',
      },
      results: [{ ...rick, id: 781, name: 'Personaje de la página 40' }],
    });

    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Personaje de la página 40');
    expect(compiled.textContent).toContain('Página 40 de 42');
    expect(compiled.querySelector('dialog')?.open).toBe(false);
  });

  it('debe cargar la página siguiente al pulsar Siguiente', async () => {
    const fixture = TestBed.createComponent(CharacterList);
    await flushCharacters(
      fixture,
      'https://rickandmortyapi.com/api/character?page=1',
      firstPage,
    );

    const compiled = fixture.nativeElement as HTMLElement;
    const nextButton = Array.from(compiled.querySelectorAll('button')).find(
      (button) => button.textContent?.includes('Siguiente'),
    );

    nextButton?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=2').flush(secondPage);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Morty Smith');
    expect(compiled.textContent).toContain('Página 2 de 42');
    expect(compiled.textContent).not.toContain('Rick Sanchez');
  });

  it('debe buscar por nombre después del debounce y volver a la página 1', async () => {
    const fixture = TestBed.createComponent(CharacterList);
    await flushCharacters(
      fixture,
      'https://rickandmortyapi.com/api/character?page=1',
      firstPage,
    );

    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = 'rick';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    httpMock.expectNone(
      (request) =>
        request.url === 'https://rickandmortyapi.com/api/character' &&
        request.params.get('name') === 'rick',
    );

    await new Promise((resolve) => setTimeout(resolve, 450));
    fixture.detectChanges();
    await fixture.whenStable();

    httpMock
      .expectOne(
        (request) =>
          request.url === 'https://rickandmortyapi.com/api/character' &&
          request.params.get('page') === '1' &&
          request.params.get('name') === 'rick',
      )
      .flush({
        info: { count: 1, pages: 1, next: null, prev: null },
        results: [rick],
      });

    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Página 1 de 1');
  });

  it('debe filtrar por estado y reiniciar la paginación', async () => {
    const fixture = TestBed.createComponent(CharacterList);
    await flushCharacters(
      fixture,
      'https://rickandmortyapi.com/api/character?page=1',
      firstPage,
    );

    const compiled = fixture.nativeElement as HTMLElement;
    const select = compiled.querySelector('select') as HTMLSelectElement;
    select.value = 'dead';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();

    httpMock
      .expectOne(
        (request) =>
          request.url === 'https://rickandmortyapi.com/api/character' &&
          request.params.get('page') === '1' &&
          request.params.get('status') === 'dead',
      )
      .flush({
        info: { count: 1, pages: 1, next: null, prev: null },
        results: [{ ...rick, status: 'Dead', name: 'Adjudicator Rick' }],
      });

    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Adjudicator Rick');
    expect(compiled.textContent).toContain('Muerto');
  });

  it('debe mostrar el estado vacío cuando la API responde 404', async () => {
    const fixture = TestBed.createComponent(CharacterList);
    await flushCharacters(
      fixture,
      'https://rickandmortyapi.com/api/character?page=1',
      firstPage,
    );

    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = 'zzzz-no-existe';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    await new Promise((resolve) => setTimeout(resolve, 450));
    fixture.detectChanges();
    await fixture.whenStable();

    httpMock
      .expectOne(
        (request) =>
          request.url === 'https://rickandmortyapi.com/api/character' &&
          request.params.get('name') === 'zzzz-no-existe',
      )
      .flush({ error: 'There is nothing here' }, { status: 404, statusText: 'Not Found' });

    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('No se encontraron personajes.');
    expect(compiled.textContent).toContain('Prueba con otro nombre o estado.');
  });

  it('debe mostrar el error y reintentar la consulta', async () => {
    const fixture = TestBed.createComponent(CharacterList);
    fixture.detectChanges();
    await fixture.whenStable();

    httpMock
      .expectOne('https://rickandmortyapi.com/api/character?page=1')
      .flush('Error', { status: 500, statusText: 'Server Error' });

    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No se pudo cargar el listado de personajes.');

    const retryButton = Array.from(compiled.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Reintentar'),
    );
    retryButton?.click();
    fixture.detectChanges();

    httpMock.expectOne('https://rickandmortyapi.com/api/character?page=1').flush(firstPage);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Rick Sanchez');
  });
});
