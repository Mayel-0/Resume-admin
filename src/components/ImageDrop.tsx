import { useState, type DragEvent } from "react";
import { useApi } from "../hooks/useApi";
import { toError } from "../lib/errors";
import { imageSrc } from "../lib/imageSrc";

interface ImageDropProps {
  /** Valeur initiale : chemin servi par le back, ex. "/uploads/abc.webp" */
  value?: string;
  /** Nom du champ caché (formulaires lus avec FormData) */
  name?: string;
  onChange?: (url: string) => void;
}

/** Aperçu + dépôt (ou clic) d'une image : envoyée au serveur, l'URL est renvoyée. */
export function ImageDrop({ value = "", name, onChange }: ImageDropProps) {
  const [url, setUrl] = useState(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const { upload } = useApi();

  const send = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const next = await upload(file);
      setUrl(next);
      onChange?.(next);
    } catch (err) {
      setError(toError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setOver(false);
    void send(e.dataTransfer.files[0]);
  };

  return (
    <div className="image-drop">
      {name && <input type="hidden" name={name} value={url} />}
      <label
        className={`image-drop__zone${over ? " image-drop__zone--over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={handleDrop}
      >
        {url ? (
          <img className="image-drop__preview" src={imageSrc(url)} alt="Aperçu" />
        ) : (
          <span className="image-drop__empty">Aucune image</span>
        )}
        <span className="image-drop__hint">
          {busy ? "Envoi…" : "Glisser une image ici ou cliquer (webp, png, jpg, avif)"}
        </span>
        <input
          className="image-drop__input"
          type="file"
          accept="image/webp,image/png,image/jpeg,image/avif"
          disabled={busy}
          onChange={(e) => {
            void send(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error && <p className="image-drop__error" role="alert">{error}</p>}
    </div>
  );
}
