# Rastro (web)

La web de Rastro, la app de compraventa de segunda mano, con React + Vite + Redux Toolkit (RTK Query).

Se puede ver la lista de anuncios y filtrarla, ver la ficha de un anuncio con sus ofertas, hacer ofertas, publicar un anuncio y, si eres el vendedor, cambiarle el precio o borrarlo. El desplegable "Soy..." de la cabecera simula quién es el usuario (no hay login).

## Direcciones

- **Web (Netlify):** https://rastro-javier.netlify.app
- **API (Render):** https://api-rastro-pjy3.onrender.com/api (por ejemplo, [`/api/listings`](https://api-rastro-pjy3.onrender.com/api/listings))

La API es la de la entrega de Express ([api-rastro](https://github.com/javiervcf98/api-rastro)), con la base de datos en MongoDB Atlas. La versión gratuita de Render se duerme: la primera petición puede tardar un minuto.

## Cómo arrancarla en local

Con la API de Express (en `api-rastro`, con MongoDB de Docker arrancado):

```bash
# en api-rastro
npm run dev   # la API en http://localhost:3000

# en rastro-web
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3000/api
npm run dev            # la web en http://localhost:5174
```

### Versión con json-server (primera parte)

La primera parte de la entrega funcionaba con json-server y está en la etiqueta [`v1-json-server`](https://github.com/javiervcf98/rastro-web/tree/v1-json-server):

```bash
git checkout v1-json-server
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3001
npm run api            # json-server con db.json en http://localhost:3001
npm run dev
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
