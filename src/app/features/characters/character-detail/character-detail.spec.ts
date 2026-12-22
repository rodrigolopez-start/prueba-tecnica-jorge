import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Character } from '../../../core/models/character.model';
import { CharacterDetail } from './character-detail';

describe('CharacterDetail', () => {
  let httpMock: HttpTestingController;

  const rick: Character = {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    episode: [
      'https://rickandmortyapi.com/api/episode/1',
      'https://rickandmortyapi.com/api/episode/2',
    ],
    url: '',
    created: '',
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CharacterDetail],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe mostrar la información del personaje', async () => {
    const fixture = TestBed.createComponent(CharacterDetail);
    fixture.componentRef.setInput('id', '1');
    fixture.detectChanges();

    httpMock.expectOne('https://rickandmortyapi.com/api/character/1').flush(rick);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Rick Sanchez');
    expect(compiled.textContent).toContain('Vivo');
    expect(compiled.textContent).toContain('Human');
    expect(compiled.textContent).toContain('Masculino');
    expect(compiled.textContent).toContain('Earth (C-137)');
    expect(compiled.textContent).toContain('Citadel of Ricks');
    expect(compiled.textContent).toContain('2');
    expect(compiled.textContent).toContain('Volver al listado');
    expect(compiled.querySelector('.detail__back')?.getAttribute('href')).toBe('/characters');
    expect(compiled.textContent).toContain('Agregar a favoritos');
    expect(compiled.querySelector('.detail__image')?.getAttribute('fetchpriority')).toBe(
      'high',
    );
    expect(compiled.querySelector('.detail__image')?.getAttribute('loading')).toBeNull();
  });

  it('debe volver a favoritos cuando el detalle se abrió desde esa sección', async () => {
    const fixture = TestBed.createComponent(CharacterDetail);
    fixture.componentRef.setInput('id', '1');
    fixture.componentRef.setInput('origen', 'favoritos');
    fixture.detectChanges();

    httpMock.expectOne('https://rickandmortyapi.com/api/character/1').flush(rick);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Volver a favoritos');
    expect(compiled.querySelector('.detail__back')?.getAttribute('href')).toBe('/favorites');
    expect(compiled.textContent).toContain('Agregar a favoritos');
  });

  it('debe mostrar el estado vacío cuando el personaje no existe', async () => {
    const fixture = TestBed.createComponent(CharacterDetail);
    fixture.componentRef.setInput('id', '9999');
    fixture.detectChanges();

    httpMock
      .expectOne('https://rickandmortyapi.com/api/character/9999')
      .flush({ error: 'Character not found' }, { status: 404, statusText: 'Not Found' });

    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No se encontró el personaje.');
  });
});
