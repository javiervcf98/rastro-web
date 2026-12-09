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
