import { TestBed } from '@angular/core/testing';
import { ErrorState } from './error-state';

describe('ErrorState', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorState],
    }).compileComponents();
  });

  it('debe mostrar el mensaje y emitir el reintento', async () => {
    const fixture = TestBed.createComponent(ErrorState);
    fixture.componentRef.setInput('message', 'No se pudo cargar el listado de personajes.');
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const retrySpy = vi.fn();
    fixture.componentInstance.retry.subscribe(retrySpy);

    expect(compiled.textContent).toContain('No se pudo cargar el listado de personajes.');

    compiled.querySelector('button')?.click();
    expect(retrySpy).toHaveBeenCalledTimes(1);
  });
});
