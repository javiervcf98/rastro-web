import { useGetOffersQuery } from "../../app/api";
import { formatPrice } from "../../app/labels";
import { Loading } from "../../components/ui/Loading";
import { StatusBadge } from "../listings/StatusBadge";
import styles from "./OfferList.module.css";

type OfferListProps = {
  listingId: string;
};

// La lista pide sus propios datos: solo necesita saber de qué anuncio
export function OfferList({ listingId }: OfferListProps) {
  const { data: offers, isLoading, isError } = useGetOffersQuery(listingId);

  if (isLoading) {
    return <Loading text="Cargando ofertas..." />;
  }

  if (isError || !offers) {
    return <p className="error">No se han podido cargar las ofertas.</p>;
  }

  return (
    <div className={styles.box}>
      <h2>Ofertas ({offers.length})</h2>
      {offers.length === 0 && <p className="loading">Todavía no hay ofertas.</p>}
      {offers.map((offer) => (
        <div key={offer._id} className={styles.offer}>
          <span>{offer.buyer.name}</span>
          <strong>{formatPrice(offer.amount)}</strong>
          <StatusBadge status={offer.status} />
        </div>
      ))}
    </div>
  );
}
