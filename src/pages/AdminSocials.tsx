import { useResource } from "../hooks/useResource";
import { highestOrder } from "../lib/order";
import { EditableField } from "../components/EditableField";
import { CreateField } from "../components/CreateField";
import { DeleteButton } from "../components/DeleteField";

export default function AdminSocials() {
  const { data: socials, loading, error, reload: loadSocials } = useResource("/socials");

  if (loading) return <p>Chargement…</p>;
  if (error)   return <p>Erreur : {error.message}</p>;
  if (!socials) return <p>Aucun socials trouvé.</p>;

  const maxOrder = highestOrder(socials);

  return (
    <section className="admin-socials">
      <div className="admin-socials__inner">
        <div className="admin-socials__create">
          <CreateField
            route="/socials"
            currentOrder={maxOrder}
            onSuccess={loadSocials}
          >
            <label>Nom affiché</label>
            <input name="label" type="text" />
            <label>Pseudo</label>
            <input name="handle" type="text" />
            <label>Lien</label>
            <input name="href" type="text" />
            <label>Icône</label>
            <input name="icon" type="text" />
            <label>Tracé SVG (path)</label>
            <input name="path" type="text" />
            <label>viewBox SVG</label>
            <input name="viewbox" type="text" />
          </CreateField>
        </div>
        <div className="admin-socials__list">
          {socials.map((social) => (
            <article key={social.id} className="admin-socials__card">
              <label>Nom affiché</label>
              <EditableField
                item={social}
                route={`/socials/${social.id}`}
                fieldKey="label"
              />
              <label>Pseudo</label>
              <EditableField
                item={social}
                route={`/socials/${social.id}`}
                fieldKey="handle"
              />
              <label>Lien</label>
              <EditableField
                item={social}
                route={`/socials/${social.id}`}
                fieldKey="href"
              />
              <label>Icône</label>
              <EditableField
                item={social}
                route={`/socials/${social.id}`}
                fieldKey="icon"
              />
              <label>Tracé SVG (path)</label>
              <EditableField
                item={social}
                route={`/socials/${social.id}`}
                fieldKey="path"
              />
              <label>viewBox SVG</label>
              <EditableField
                item={social}
                route={`/socials/${social.id}`}
                fieldKey="viewbox"
              />
              <DeleteButton
              route={`/socials/${social.id}`}
              onSuccess={loadSocials}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
