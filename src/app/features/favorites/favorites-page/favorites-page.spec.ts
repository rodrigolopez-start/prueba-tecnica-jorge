import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Character } from '../../../core/models/character.model';
import { FavoritesPage } from './favorites-page';

describe('FavoritesPage', () => {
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

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [FavoritesPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe mostrar el estado vacío cuando no hay favoritos', async () => {
    const fixture = TestBed.createComponent(FavoritesPage);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Favoritos');
    expect(compiled.textContent).toContain('Todavía no tienes favoritos.');
    expect(compiled.textContent).toContain('Ir al listado de personajes');
  });

  it('debe mostrar los personajes guardados', async () => {
    localStorage.setItem(storageKey, JSON.stringify([rick]));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [FavoritesPage],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(FavoritesPage);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Human');
    expect(compiled.querySelector('a.card__link')?.getAttribute('href')).toBe(
      '/characters/1?origen=favoritos',
    );
    expect(compiled.querySelector('img')?.getAttribute('loading')).toBe('eager');
    expect(compiled.querySelector('img')?.getAttribute('fetchpriority')).toBe('high');
  });

  it('debe quitar un favorito y mostrar el estado vacío', async () => {
    localStorage.setItem(storageKey, JSON.stringify([rick]));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [FavoritesPage],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(FavoritesPage);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const removeButton = compiled.querySelector('button') as HTMLButtonElement;
    removeButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).not.toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Todavía no tienes favoritos.');
  });
});
