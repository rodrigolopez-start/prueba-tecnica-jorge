import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('debe mostrar el título y los enlaces de navegación', async () => {
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Explorador de Rick and Morty');
    expect(compiled.textContent).toContain('Personajes');
    expect(compiled.textContent).toContain('Favoritos');
  });
});
