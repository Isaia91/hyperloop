export interface Ville {
  nom: string;
  horaires: string[];
  jours: string[];
}

export interface Ligne {
  id: string;
  nom: string;
  image: string;
  villes: Ville[];
}
