# Rastro (web)

La web de Rastro, la app de compraventa de segunda mano, con React + Vite + Redux Toolkit (RTK Query).

Se puede ver la lista de anuncios y filtrarla, ver la ficha de un anuncio con sus ofertas, hacer ofertas, publicar un anuncio y, si eres el vendedor, cambiarle el precio o borrarlo. El desplegable "Soy..." de la cabecera simula quién es el usuario (no hay login).

## Cómo arrancarla

```bash
npm install
cp .env.example .env
npm run api   # json-server con db.json en http://localhost:3001
npm run dev   # la web en http://localhost:5174
```

Si `db.json` se llena de pruebas, vuelve a los datos de partida con `cp db.initial.json db.json`.

## Capturas

### Listado con filtros

![Listado con filtros](docs/capturas/listado.png)

### Ficha como comprador

![Ficha como comprador](docs/capturas/ficha-comprador.png)

### Ficha como vendedor

![Ficha como vendedor](docs/capturas/ficha-vendedor.png)

### Publicar

![Publicar un anuncio](docs/capturas/publicar.png)
