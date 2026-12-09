# Respuestas

## Pregunta 1

**¿Por qué `changeFilter` hace una copia con `new URLSearchParams(searchParams)` en vez de cambiar `searchParams` directamente?**

Porque `searchParams` es estado de React (lo da `useSearchParams`), y el estado no se cambia: se crea uno nuevo. Si hiciéramos `searchParams.set(...)`, cambiaríamos el objeto que React ya tiene guardado, pero React no se enteraría de que algo ha cambiado y no volvería a pintar la página. Además, la URL seguiría igual hasta que alguien llamara a `setSearchParams`.

Con la copia, modificamos `next` (un objeto nuevo) y se lo pasamos a `setSearchParams(next)`. React Router cambia la URL, React ve un estado nuevo y vuelve a pintar `ListingsPage` con los filtros nuevos, así que `useGetListingsQuery` pide los anuncios filtrados.

## Pregunta 2

**`OfferForm` y `OfferList` son hermanos y no se pasan nada. ¿Cómo se entera la lista de que hay una oferta nueva?**

Por las etiquetas (tags) de RTK Query. `getOffers` dice que sus datos son `"Offer"` (`providesTags: ["Offer"]`) y `createOffer` dice que, al terminar, esos datos ya no valen (`invalidatesTags: ["Offer"]`).

Cuando `OfferForm` crea la oferta, RTK Query marca como caducada toda la caché con la etiqueta `"Offer"`. Como `OfferList` está en pantalla usando `useGetOffersQuery`, RTK Query vuelve a pedir `GET /offers?listingId=...` él solo y la lista se pinta con la oferta nueva. Los dos componentes no se hablan: se comunican a través de la caché del store, que es compartida.
