import { derived, writable } from "svelte/store";
import type {
  Medication,
  NavigationState,
  PriceData,
  ViewType,
} from "./types.ts";

// All medications loaded from XLS
export const allMedications = writable<Medication[]>([]);

// Filtered medications based on search/filters
export const filteredMedications = writable<Medication[]>([]);

// Current view type
export const currentView = writable<ViewType>("categories");

// Current filter (all, Générique, Princeps, Vital, Essentiel)
export const currentFilter = writable<string>("all");

// Pagination
export const currentPage = writable<number>(1);
export const itemsPerPage = writable<number>(50);

// Search term
export const searchTerm = writable<string>("");

// Navigation stack for back button
export const navigationStack = writable<NavigationState[]>([]);

// Loading state
export const isLoading = writable<boolean>(true);

// Current DCI being viewed
export const currentDCI = writable<string | null>(null);

// Price data from liste_med_prix.xls
export const priceData = writable<PriceData[]>([]);

// Derived store: categories grouped by therapeutic class
export const categories = derived(allMedications, ($allMedications) => {
  const categoriesMap: Record<string, Medication[]> = {};

  $allMedications.forEach((med) => {
    const className = med.Classe || "Non classifié";
    if (!categoriesMap[className]) {
      categoriesMap[className] = [];
    }
    categoriesMap[className].push(med);
  });

  return Object.entries(categoriesMap).sort((a, b) =>
    b[1].length - a[1].length
  );
});

// Derived store: DCI groups
export const dciGroups = derived(
  filteredMedications,
  ($filteredMedications) => {
    const dciMap: Record<string, Medication[]> = {};

    $filteredMedications.forEach((med) => {
      const dci = med.DCI || "Sans DCI";
      if (!dciMap[dci]) {
        dciMap[dci] = [];
      }
      dciMap[dci].push(med);
    });

    return Object.entries(dciMap).sort((a, b) => b[1].length - a[1].length);
  },
);
