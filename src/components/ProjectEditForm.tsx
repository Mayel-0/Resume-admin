import { useState, type FormEvent } from "react";
import { useApi } from "../hooks/useApi";
import { toError } from "../lib/errors";
import { ImageDrop } from "./ImageDrop";
import type { Project, ProjectTag, ProjectTechStack, TechType } from "../models";

/** Champs courts (input) puis longs (textarea) du formulaire projet. */
const SHORT_FIELDS = [
  "title", "year", "visibility", "intro", "contextTitle",
  "githubUrl", "liveUrl", "linkLabel",
] as const;
const LONG_FIELDS = ["context", "readme", "note"] as const;

/** Libellés lisibles : ce que chaque champ modifie sur le site. */
const LABELS: Record<string, string> = {
  title: "Titre du projet",
  year: "Année",
  visibility: "Visibilité",
  intro: "Phrase d'accroche",
  contextTitle: "Titre du bloc contexte",
  githubUrl: "Lien GitHub",
  liveUrl: "Lien du site en ligne",
  linkLabel: "Texte du bouton de lien",
  context: "Contexte",
  readme: "Description détaillée (readme)",
  note: "Note",
};

interface StackRow {
  label: string;
  type: TechType;
}

interface ProjectEditFormProps {
  project: Project;
  tags: ProjectTag[];
  stack: ProjectTechStack[];
  /** Appelé après un enregistrement réussi, pour rafraîchir en arrière-plan */
  onSaved: () => void;
}

/** Un seul formulaire, un seul bouton : champs + tags + stack en une requête. */
export function ProjectEditForm({ project, tags, stack, onSaved }: ProjectEditFormProps) {
  const [fields, setFields] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      [...SHORT_FIELDS, ...LONG_FIELDS, "imageUrl" as const].map((key) => [key, project[key] ?? ""]),
    ),
  );
  const [tagsText, setTagsText] = useState(tags.map((t) => t.tag).join(", "));
  const [stackRows, setStackRows] = useState<StackRow[]>(
    stack.map(({ label, type }) => ({ label, type })),
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { saveProjectFull } = useApi();

  const setField = (key: string, value: string) =>
    setFields((current) => ({ ...current, [key]: value }));

  const updateRow = (index: number, change: Partial<StackRow>) =>
    setStackRows((rows) => rows.map((row, i) => (i === index ? { ...row, ...change } : row)));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await saveProjectFull(project.id, {
        // Un champ vide = non renseigné (null), sauf le titre et la visibilité
        project: Object.fromEntries(
          Object.entries(fields).map(([key, value]) => [
            key,
            value === "" && key !== "title" && key !== "visibility" ? null : value,
          ]),
        ),
        tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
        techStack: stackRows.filter((row) => row.label.trim() !== ""),
      });
      setMessage("Enregistré ✔");
      onSaved();
    } catch (err) {
      setMessage(toError(err).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="project-form">
      <div className="project-form__media">
        <h3>Image du projet</h3>
        <ImageDrop value={fields.imageUrl} onChange={(url) => setField("imageUrl", url)} />
      </div>
      <div className="project-form__grid">
      {SHORT_FIELDS.map((key) => (
        <div className="admin-project__field" key={key}>
          <label htmlFor={`${project.id}-${key}`}>{LABELS[key]}</label>
          <input
            id={`${project.id}-${key}`}
            type="text"
            value={fields[key]}
            onChange={(e) => setField(key, e.target.value)}
          />
        </div>
      ))}
      </div>
      {LONG_FIELDS.map((key) => (
        <div className="admin-project__field" key={key}>
          <label htmlFor={`${project.id}-${key}`}>{LABELS[key]}</label>
          <textarea
            id={`${project.id}-${key}`}
            rows={5}
            value={fields[key]}
            onChange={(e) => setField(key, e.target.value)}
          />
        </div>
      ))}

      <div className="admin-project__field">
        <label htmlFor={`${project.id}-tags`}>Tags (séparés par des virgules)</label>
        <input
          id={`${project.id}-tags`}
          type="text"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
        />
        <ul className="chips" aria-label="Aperçu des tags">
          {tagsText.split(",").map((t) => t.trim()).filter(Boolean).map((t) => (
            <li className="chip" key={t}>{t}</li>
          ))}
        </ul>
      </div>

      <div className="admin-project__relation">
        <h3>Stack technique</h3>
        {stackRows.map((row, index) => (
          <div className="admin-project__relation-item" key={index}>
            <input
              type="text"
              aria-label="Nom"
              value={row.label}
              onChange={(e) => updateRow(index, { label: e.target.value })}
            />
            <select
              aria-label="Type"
              value={row.type}
              onChange={(e) => updateRow(index, { type: e.target.value as TechType })}
            >
              <option value="language">Langage</option>
              <option value="framework">Framework / bibliothèque</option>
            </select>
            <button type="button" onClick={() => setStackRows((rows) => rows.filter((_, i) => i !== index))}>
              ✕
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setStackRows((rows) => [...rows, { label: "", type: "language" }])}>
          + Ajouter une techno
        </button>
      </div>

      <button type="submit" disabled={saving}>
        {saving ? "Enregistrement…" : "💾 Enregistrer"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
