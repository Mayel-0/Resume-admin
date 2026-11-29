import { useResource } from "../hooks/useResource";
import { highestOrder } from "../lib/order";
import { ProjectEditForm } from "../components/ProjectEditForm";
import { CreateField } from "../components/CreateField";
import { DeleteButton } from "../components/DeleteField";
import { ImageDrop } from "../components/ImageDrop";
import { imageSrc } from "../lib/imageSrc";

export default function AdminProjects() {
  const projectsResource = useResource("/projects");
  const tagsResource = useResource("/project-tags");
  const stackResource = useResource("/project-tech-stack");
  const projects = projectsResource.data;
  const projectTags = tagsResource.data;
  const projectStack = stackResource.data;
  const error = projectsResource.error ?? tagsResource.error ?? stackResource.error;

  const loadProjects = () => {
    projectsResource.reload();
    tagsResource.reload();
    stackResource.reload();
  };

  if (projectsResource.loading || tagsResource.loading || stackResource.loading) return <p>Chargement…</p>;
  if (error)   return <p>Erreur : {error.message}</p>;
  if (!projects || !projectTags || !projectStack) return <p>Aucun project trouvé.</p>;

  const maxOrder = highestOrder(projects);

  return (
    <section className="admin-project">
      <h2>Project</h2>
      <div className="admin-project__inner">
        <details className="admin-project__create">
          <summary>＋ Nouveau projet</summary>
          <CreateField
            key={projects.length}
            route="/projects"
            currentOrder={maxOrder}
            onSuccess={loadProjects}
            withSlug
          >
            <label>Image</label>
            <ImageDrop name="imageUrl" />
            <label>Titre</label>
            <input name="title" type="text"/>
            <label>Année</label>
            <input name="year" type="text"/>
            <label>Visibilité</label>
            <input name="visibility" type="text"/>
            <label>Phrase d'accroche</label>
            <input name="intro" type="text"/>
            <label>Titre du bloc contexte</label>
            <input name="contextTitle" type="text"/>
            <label>Contexte</label>
            <textarea name="context" rows={4} />
            <label>Description détaillée (readme)</label>
            <textarea name="readme" rows={4} />
            <label>Note</label>
            <textarea name="note" rows={4} />
            <label>Lien GitHub</label>
            <input name="githubUrl" type="text"/>
            <label>Lien du site en ligne</label>
            <input name="liveUrl" type="text"/>
            <label>Texte du bouton de lien</label>
            <input name="linkLabel" type="text"/>
          </CreateField>
        </details>
        <div className="admin-project__list">
        {projects.map((project) => (
          <details key={project.id} className="admin-project__card">
            <summary className="project-summary">
              {project.imageUrl ? (
                <img className="project-summary__thumb" src={imageSrc(project.imageUrl)} alt="" />
              ) : (
                <span className="project-summary__thumb project-summary__thumb--empty">Pas d'image</span>
              )}
              <span className="project-summary__text">
                <strong>{project.title}</strong>
                <small>{project.year ?? "—"} · {project.visibility}</small>
              </span>
            </summary>
            <ProjectEditForm
              project={project}
              tags={projectTags.filter((tag) => tag.projectId === project.id)}
              stack={projectStack.filter((item) => item.projectId === project.id)}
              onSaved={loadProjects}
            />

            <DeleteButton
              route={`/projects/${project.id}`}
              onSuccess={loadProjects}
            />
          </details>
        ))}
        </div>
      </div>
    </section>
  );
}
