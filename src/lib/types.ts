export interface Medication {
  Nom: string;
  Dosage: string;
  Forme: string;
  Présentation: string;
  DCI: string;
  Classe: string;
  "Sous Classe": string;
  Laboratoire: string;
  AMM: string;
  "Date AMM": number | string;
  "Conditionnement primaire": string;
  "Spécifocation Conditionnement primaire": string;
  tableau: string;
  "Durée de conservation": number | string;
  Indications: string;
  "G/P/B": string;
  VEIC: string;
  PrixPublic?: number;
  TarifReference?: number;
}

export interface PriceData {
  CODE_PCT: number;
  NOM_COMMERCIAL: string;
  PRIX_PUBLIC: number;
  TARIF_REFERENCE: number;
  CATEGORIE: string;
  DCI: string;
  AP: string;
}

export type ViewType = "categories" | "medications" | "dci" | "dci-search";

export interface NavigationState {
  view: string;
  className?: string;
  dci?: string;
}

export interface DCIGroup {
  dci: string;
  medications: Medication[];
}
