import { provideRouter, Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { routes } from '../../app.routes';
import { Header } from './header';

describe('Header', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('debe mostrar el título y los enlaces de navegación', async () => {
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Rick and Morty Explorer');
    expect(compiled.textContent).toContain('Personajes');
    expect(compiled.textContent).toContain('Favoritos');
  });

  it('debe marcar la página actual en la navegación', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(Header);

    fixture.detectChanges();
    await router.navigateByUrl('/characters');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('nav a'));
    const personajes = links.find((link) => link.textContent?.includes('Personajes'));
    const favoritos = links.find((link) => link.textContent?.includes('Favoritos'));

    expect(personajes?.getAttribute('aria-current')).toBe('page');
    expect(favoritos?.hasAttribute('aria-current')).toBe(false);
  });
});
