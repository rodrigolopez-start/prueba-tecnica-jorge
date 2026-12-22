# Explorador de Rick and Morty

Aplicación web en Angular para visualizar, buscar y gestionar personajes de Rick and Morty mediante la API pública [https://rickandmortyapi.com/api](https://rickandmortyapi.com/api).

Este repositorio ya incluye el proyecto Angular en Docker y el servicio que consume la API de personajes.

## Requisitos

- Docker Desktop
- Docker Compose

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

## Ejecución local (opcional)

Si prefieres ejecutar la aplicación sin Docker, necesitas Node.js 24.15 o superior:

```bash
npm install
npm start
```

Luego abre [http://localhost:4200](http://localhost:4200).

## Estado actual

- Proyecto Angular 22 con enrutamiento y SCSS.
- Contenedor de desarrollo con Node 24.
- Modelos tipados y `CharacterService` para listar personajes y consultar un detalle.
- Los siguientes pasos incorporarán el listado visual, el detalle y los favoritos.
