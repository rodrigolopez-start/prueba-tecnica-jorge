import { TestBed } from '@angular/core/testing';
import { Character } from '../../core/models/character.model';
import { FavoriteButton } from './favorite-button';

describe('FavoriteButton', () => {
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
      imports: [FavoriteButton],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe agregar y quitar el personaje de favoritos', async () => {
    const fixture = TestBed.createComponent(FavoriteButton);
    fixture.componentRef.setInput('character', rick);
    fixture.componentRef.setInput('showLabel', true);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('button') as HTMLButtonElement;

    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Agregar a favoritos: Rick Sanchez');
    expect(compiled.textContent).toContain('Agregar a favoritos');

    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Quitar de favoritos: Rick Sanchez');
    expect(compiled.textContent).toContain('Quitar de favoritos');

    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(button.getAttribute('aria-pressed')).toBe('false');
  });
});
