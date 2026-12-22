import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Character } from '../../core/models/character.model';
import { CharacterCard } from './character-card';

describe('CharacterCard', () => {
  const character: Character = {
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
      imports: [CharacterCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe mostrar imagen, nombre, especie y estado', async () => {
    const fixture = TestBed.createComponent(CharacterCard);
    fixture.componentRef.setInput('character', character);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const image = compiled.querySelector('img');

    expect(image?.getAttribute('src')).toBe(character.image);
    expect(image?.getAttribute('alt')).toBe('Imagen de Rick Sanchez');
    expect(image?.getAttribute('loading')).toBe('lazy');
    expect(image?.getAttribute('fetchpriority')).toBeNull();
    expect(image?.getAttribute('width')).toBe('300');
    expect(image?.getAttribute('height')).toBe('300');
    expect(compiled.textContent).toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Human');
    expect(compiled.textContent).toContain('Vivo');
    expect(compiled.querySelector('a')?.getAttribute('href')).toBe('/characters/1');
    expect(compiled.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Agregar a favoritos: Rick Sanchez',
    );
  });

  it('debe cargar de inmediato y con prioridad la imagen principal', async () => {
    const fixture = TestBed.createComponent(CharacterCard);
    fixture.componentRef.setInput('character', character);
    fixture.componentRef.setInput('imageLoading', 'eager');
    fixture.componentRef.setInput('imagePriority', true);
    await fixture.whenStable();

    const image = (fixture.nativeElement as HTMLElement).querySelector('img');
    expect(image?.getAttribute('loading')).toBe('eager');
    expect(image?.getAttribute('fetchpriority')).toBe('high');
  });
});
