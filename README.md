# Rick and Morty Explorer

Aplicación web en Angular para visualizar, buscar y gestionar personajes de Rick and Morty mediante la API pública [https://rickandmortyapi.com/api](https://rickandmortyapi.com/api).

## Funcionalidades

- Listado de personajes en tarjetas con imagen, nombre, especie y estado.
- Paginación usando los metadatos de la API (`page`, `pages`, `next` y `prev`), con una cuadrícula para ir directo a cualquier página. En móvil la paginación permanece visible al pie de la pantalla.
- Búsqueda por nombre con debounce y filtro por estado.
- Pantalla de detalle en `/characters/:id` con imagen, nombre, estado, especie, género, origen, última ubicación conocida y cantidad de episodios.
- Favoritos: agregar o quitar desde la tarjeta y el detalle, sección `/favorites` y persistencia en `LocalStorage` sin duplicados.
- Estados de carga, error con reintento y resultados vacíos.
- Diseño responsive para móvil y escritorio.

## Requisitos

### Con Docker

- Docker Desktop
- Docker Compose

### Ejecución local (opcional)

- Node.js 24.15 o superior
- npm 11

## Ejecución con Docker

Desde la raíz del proyecto:

```bash
docker compose up --build
```

Cuando el servidor esté listo, abre [http://localhost:4200](http://localhost:4200).

Para detener el contenedor:

```bash
docker compose down
```

El código fuente se monta como volumen, así que los cambios se recargan automáticamente durante el desarrollo.

Para ejecutar las pruebas unitarias dentro del contenedor:

```bash
docker compose exec web npm test -- --watch=false
```

## Ejecución local (opcional)

Si prefieres ejecutar la aplicación sin Docker:

```bash
npm install
npm start
```

Luego abre [http://localhost:4200](http://localhost:4200).

Pruebas unitarias en local:

```bash
npm test -- --watch=false
```

Compilación de producción:

```bash
npm run build
```

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Redirige a `/characters` |
| `/characters` | Listado paginado, con búsqueda y filtro |
| `/characters/:id` | Detalle de un personaje |
| `/favorites` | Personajes guardados como favoritos |

El listado conserva `page`, `name` y `status` en la URL. Al volver desde el detalle se restaura la misma página y los mismos filtros.

## Estructura del código

```text
src/app/
  core/           Modelos y servicios (API y favoritos)
  features/       Páginas de listado, detalle y favoritos
  layout/         Encabezado y navegación
  shared/         Tarjeta, botón de favorito y estados de UI
```

## Decisiones técnicas

- **Angular 22 con componentes standalone.** Cumple el requisito de Angular 19 o superior y evita módulos innecesarios. El enrutador usa `withComponentInputBinding()` para pasar el `id` de la ruta y el query param `origen` a las pantallas.
- **HttpClient y servicios inyectables.** `CharacterService` concentra el consumo de `/character` y `/character/:id`. Los filtros se envían solo cuando tienen valor.
- **Signals para el estado de pantalla y RxJS para el flujo asíncrono.** La búsqueda usa `debounceTime(400)` y `distinctUntilChanged()` para no disparar una petición por cada tecla. `switchMap()` cancela la consulta anterior si llega un criterio nuevo.
- **La URL es la fuente de verdad del listado.** Página, nombre y estado viven en query params. Así el botón atrás del navegador y el enlace “Volver al listado” recuperan el mismo contexto.
- **El 404 de la API se trata como listado vacío.** Cuando ningún personaje coincide con el filtro, la API responde 404. La aplicación muestra el estado vacío en lugar de un error.
- **Favoritos en un servicio con Signals y `LocalStorage`.** La clave es `rick-and-morty-favorites`. Se guarda una copia del personaje para pintar la sección de favoritos sin volver a pedir cada detalle. Los duplicados se evitan por `id`. Si el dato guardado es inválido, el listado inicia vacío.
- **Componentes reutilizables.** La tarjeta, el botón de favorito, el spinner, el error y el vacío se comparten entre listado, detalle y favoritos.
- **Estilos SCSS y diseño responsive.** La grilla usa `auto-fill` y `minmax()`, los filtros se apilan en pantallas chicas y el detalle pasa de una columna a dos cuando hay espacio. No se añadió una librería de UI para mantener el proyecto liviano. El título del encabezado usa la fuente gratuita Get Schwifty de jonizaak ([DeviantArt](https://www.deviantart.com/jonizaak/art/Get-Schwifty-A-Rick-and-Morty-font-638073728)).
- **Salto directo de página.** Al pulsar “Página X de Y” se abre un diálogo con una cuadrícula de todas las páginas. En pantallas de hasta 767 px la paginación queda fija al pie para cambiar de página sin llegar al final del listado; en tablet y escritorio sigue al final del contenido.
- **Carga diferida de rutas.** Listado, detalle y favoritos se importan con `loadComponent()`. El bundle inicial solo incluye el armazón de la aplicación; cada pantalla se descarga al entrar a su ruta.
- **Carga diferida de imágenes.** En listado y favoritos, las primeras seis tarjetas se piden de inmediato y la primera lleva `fetchpriority="high"`. El resto usa `loading="lazy"`. La imagen del detalle se carga con prioridad alta porque es el contenido principal de esa pantalla.
- **Docker de desarrollo.** La imagen usa Node 24 Alpine y `ng serve` en el puerto 4200, con volúmenes para recarga en caliente. Es el entorno principal de trabajo de esta prueba.

## Pruebas

Hay pruebas unitarias de servicios, listado, detalle, favoritos y componentes compartidos. Cubren, entre otros casos, la paginación, el debounce de búsqueda, el 404 como vacío, la persistencia de favoritos y la ausencia de duplicados.

## API

Documentación: [https://rickandmortyapi.com/documentation](https://rickandmortyapi.com/documentation)
