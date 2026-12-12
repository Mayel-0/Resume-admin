import { useResource } from "../hooks/useResource";
import { highestOrder } from "../lib/order";
import { EditableField } from "../components/EditableField";
import { CreateField } from "../components/CreateField";
import { DeleteButton } from "../components/DeleteField";

// Mêmes styles que la page Briefs : une liste de cartes éditables
export default function AdminServices() {
  const { data: services, loading, error, reload } = useResource("/services");

  if (loading) return <p>Chargement…</p>;
  if (error) return <p>Erreur : {error.message}</p>;
  if (!services) return <p>Aucune offre trouvée.</p>;

  return (
    <section className="admin-briefs">
      <h2>Micro-entreprise</h2>
      <p>La première offre est le grand bloc avec la démo de l'éditeur. Détails : séparés par des virgules.</p>
      <div className="admin-briefs__inner">
        <div className="admin-briefs__create">
          <CreateField route="/services" currentOrder={highestOrder(services)} onSuccess={reload}>
            <label>Étiquette</label>
            <input name="tag" type="text" required />
            <label>Titre</label>
            <input name="title" type="text" required />
            <label>Texte</label>
            <textarea name="text" required />
            <label>Détails</label>
            <input name="details" type="text" placeholder="React, Mobile d'abord, Référencement" />
          </CreateField>
        </div>

        <div className="admin-briefs__list">
          {services.map((service) => (
            <article className="admin-briefs__card" key={service.id}>
              <div className="admin-briefs__field">
                <label>Étiquette</label>
                <EditableField item={service} route={`/services/${service.id}`} fieldKey="tag" />
              </div>
              <div className="admin-briefs__field">
                <label>Titre</label>
                <EditableField item={service} route={`/services/${service.id}`} fieldKey="title" />
              </div>
              <div className="admin-briefs__field">
                <label>Texte</label>
                <EditableField item={service} route={`/services/${service.id}`} fieldKey="text" type="multiline" />
              </div>
              <div className="admin-briefs__field">
                <label>Détails</label>
                <EditableField item={service} route={`/services/${service.id}`} fieldKey="details" />
              </div>
              <DeleteButton route={`/services/${service.id}`} onSuccess={reload} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
