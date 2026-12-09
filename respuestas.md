# Respuestas

## Pregunta 1

**¿Por qué `changeFilter` hace una copia con `new URLSearchParams(searchParams)` en vez de cambiar `searchParams` directamente?**

Porque `searchParams` es estado de React (lo da `useSearchParams`), y el estado no se cambia: se crea uno nuevo. Si hiciéramos `searchParams.set(...)`, cambiaríamos el objeto que React ya tiene guardado, pero React no se enteraría de que algo ha cambiado y no volvería a pintar la página. Además, la URL seguiría igual hasta que alguien llamara a `setSearchParams`.

Con la copia, modificamos `next` (un objeto nuevo) y se lo pasamos a `setSearchParams(next)`. React Router cambia la URL, React ve un estado nuevo y vuelve a pintar `ListingsPage` con los filtros nuevos, así que `useGetListingsQuery` pide los anuncios filtrados.

## Pregunta 2

**`OfferForm` y `OfferList` son hermanos y no se pasan nada. ¿Cómo se entera la lista de que hay una oferta nueva?**

Por las etiquetas (tags) de RTK Query. `getOffers` dice que sus datos son `"Offer"` (`providesTags: ["Offer"]`) y `createOffer` dice que, al terminar, esos datos ya no valen (`invalidatesTags: ["Offer"]`).

Cuando `OfferForm` crea la oferta, RTK Query marca como caducada toda la caché con la etiqueta `"Offer"`. Como `OfferList` está en pantalla usando `useGetOffersQuery`, RTK Query vuelve a pedir `GET /offers?listingId=...` él solo y la lista se pinta con la oferta nueva. Los dos componentes no se hablan: se comunican a través de la caché del store, que es compartida.

## Pregunta 3

**¿Qué cambia en la ficha? La ficha no recibe el usuario por props: ¿cómo se entera de que ha cambiado? ¿Se vuelve a pedir el anuncio a la API?**

Cambia la columna de la derecha. Con Luis Martín (el vendedor del Seat) sale "Tu anuncio", con el precio y el botón de borrar. Con Ana García sale el formulario "Hacer una oferta". La lista de ofertas y los datos del anuncio no cambian.

La ficha se entera por el Context. `ListingDetailPage` llama a `useCurrentUser()`, que lee `CurrentUserContext` con `useContext`. Cuando eliges otro usuario en el desplegable, `changeUser` cambia el estado de `CurrentUserProvider`, el Provider pasa un `value` nuevo y React vuelve a pintar todos los componentes que leen ese contexto, entre ellos la ficha. `isSeller` se vuelve a calcular con el usuario nuevo y por eso cambia lo que se ve.

No se vuelve a pedir el anuncio: en la pestaña Red no aparece ninguna petición nueva al cambiar de usuario. El anuncio ya está en la caché de RTK Query y el id de la URL no ha cambiado, así que `useGetListingQuery(id)` devuelve lo que ya tenía guardado. Solo cambia quién lo mira, no el anuncio.

## Pregunta 4

**¿Por qué hacen falta PATCH y DELETE en la lista y Content-Type en las cabeceras? ¿Qué petición de tu web fallaría sin cada uno?**

La web (en `localhost:5174` o en Netlify) y la API (en otro puerto o en Render) tienen orígenes distintos. Para las peticiones que no son "simples", el navegador pregunta antes a la API con una petición `OPTIONS` (preflight) y solo envía la de verdad si la respuesta le dice que ese método y esas cabeceras están permitidos.

- **PATCH**: sin él en `Access-Control-Allow-Methods`, fallaría **cambiar el precio** (`PATCH /listings/:id` desde `SellerPanel`).
- **DELETE**: sin él, fallaría **borrar el anuncio** (`DELETE /listings/:id`).
- **Content-Type**: nuestras peticiones con body mandan `Content-Type: application/json`, y esa cabecera con ese valor no es "simple", así que el navegador pregunta si está permitida. Sin ella en `Access-Control-Allow-Headers` fallarían **hacer una oferta** (`POST /offers`), **publicar un anuncio** (`POST /listings`) y también **cambiar el precio** (el PATCH lleva body JSON).

GET no necesita estar en la lista para el listado y la ficha: es un método simple y sin body, así que no hay preflight. Basta con `Access-Control-Allow-Origin`.

## Pregunta 5

**Con tu API, entra en el Seat Ibiza y apunta las visitas. Vuelve al listado y entra otra vez. Ahora recarga. ¿Por qué al volver a la ficha no suben y al recargar sí?**

Tu API suma una visita en cada `GET /listings/:id`. Al volver a la ficha sin recargar, RTK Query ya tiene ese anuncio en su caché (la guarda 60 segundos después de dejar de usarla), así que pinta lo que tenía guardado y no hace la petición: en la pestaña Red no aparece ningún `GET /listings/670000000000000000000001` nuevo y las visitas no suben.

Al recargar, la página arranca de cero: el store de Redux vive en memoria y se pierde, así que la caché está vacía. RTK Query tiene que pedir el anuncio a la API, la API suma una visita y la ficha enseña el número nuevo.

## Diario de errores (Parte 6)

Al cambiar `VITE_API_URL` de json-server a la API de Express, sin tocar nada más:

| # | Qué pasaba | Qué vi (Red / consola) | Causa | Cómo lo arreglé |
|---|---|---|---|---|
| 1 | El listado salía en rojo | `blocked by CORS policy` en la consola | La API no mandaba las cabeceras de CORS y además el puerto 3000 ya lo usaba otra API (la de FitVal) | Middleware de CORS en la API (6.1) con `CORS_ORIGIN=http://localhost:5174` en su `.env`, y la API de Rastro en local en el puerto 3002 (`PORT=3002`) |
| 2 | Al pulsar un anuncio: "Ese anuncio no existe." | `GET /api/listings/undefined` → 400 `El id no tiene un formato válido`. Aviso de la `key` en la consola | MongoDB llama al id `_id`, no `id`: `listing.id` era `undefined` | Tipos con `_id` y `listing._id` / `offer._id` en tarjetas, ficha, panel del vendedor y ofertas |
| 3 | Móviles hasta 200 € enseñaba también el iPhone (380 €) | `GET /api/listings?category=Phones&price:lte=200&_sort=-publishedAt` → 200 con 3 móviles | La API no entiende `price:lte`: su filtro se llama `maxPrice`. Ignora lo que no conoce | `params: { category, city, maxPrice }`. Quitado `_sort`, porque la API ya ordena |
| 4 | La ficha del Seat decía "Ofertas (0)" / error | `GET /api/offers?listingId=...` → 404 `No existe la ruta GET /api/offers?...` | Las ofertas de un anuncio están en `GET /api/listings/:id/offers` | `getOffers` pide `/listings/${listingId}/offers` |
| 5 | Ofertar daba error en rojo | `POST /api/offers` → 400 `listingId y buyerId tienen que tener formato de ObjectId` | La API espera `{ listingId, buyerId, amount }` y pone ella el estado, la fecha y el nombre del comprador | `OfferForm` manda `{ listingId, buyerId: user.id, amount }` y `NewOffer` con esos campos |
| 6 | Publicar daba error en rojo | `POST /api/listings` → 400 `sellerId no tiene un formato válido` | La API espera `sellerId`, no el objeto `seller`, y pone ella el estado, la fecha y las visitas | `NewListingPage` manda `{ ...data, sellerId: user.id, attributes: {} }` y navega a `created._id` |
| 7 | Las visitas suben al entrar en un anuncio | — | No es un error: la API suma una visita en cada `GET /listings/:id` (json-server no lo hacía) | Nada |
