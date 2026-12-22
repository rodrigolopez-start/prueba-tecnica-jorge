import { TestBed } from '@angular/core/testing';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyState],
    }).compileComponents();
  });

  it('debe mostrar el título y la descripción', async () => {
    const fixture = TestBed.createComponent(EmptyState);
    fixture.componentRef.setInput('title', 'No se encontraron personajes.');
    fixture.componentRef.setInput('description', 'Prueba con otro nombre o estado.');
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No se encontraron personajes.');
    expect(compiled.textContent).toContain('Prueba con otro nombre o estado.');
  });
});
