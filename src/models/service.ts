/** Offre de la micro-entreprise. L'ordre fixe la couleur et la taille du bloc sur le site. */
export interface Service {
  id: number;
  tag: string;
  title: string;
  text: string;
  /** Détails en pastilles, séparés par des virgules */
  details: string | null;
  order: number;
}
