import { useResource } from "../hooks/useResource";
import { highestOrder } from "../lib/order";
import { ProjectEditForm } from "../components/ProjectEditForm";
import { CreateField } from "../components/CreateField";
import { DeleteButton } from "../components/DeleteField";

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
        <div className="admin-project__create">
          <CreateField route="/projects" currentOrder={maxOrder} onSuccess={loadProjects} withSlug>
            <label>Titre</label>
            <input name="title" type="text"/>
            <label>imageUrl</label>
            <input name="imageUrl" type="text"/>
            <label>year</label>
            <input name="year" type="text"/>
            <label>visibility</label>
            <input name="visibility" type="text"/>
            <label>Intro</label>
            <input name="intro" type="text"/>
            <label>contextTitle</label>
            <input name="contextTitle" type="text"/>
            <label>context</label>
            <textarea name="context" rows={4} />
            <label>readme</label>
            <textarea name="readme" rows={4} />
            <label>note</label>
            <textarea name="note" rows={4} />
            <label>githubUrl</label>
            <input name="githubUrl" type="text"/>
            <label>liveUrl</label>
            <input name="liveUrl" type="text"/>
            <label>linkLabel</label>
            <input name="linkLabel" type="text"/>
          </CreateField>
        </div>
        <hr></hr>
        <div className="admin-project__list">
        {projects.map((project) => (
          <article key={project.id} className="admin-project__card">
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
          </article>
        ))}
        </div>
      </div>
    </section>
  );
}
