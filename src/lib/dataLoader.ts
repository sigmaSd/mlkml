import * as XLSX from "xlsx";
import type { Medication, PriceData } from "./types.ts";
import {
  allMedications,
  filteredMedications,
  isLoading,
  priceData,
} from "./stores.ts";

export async function loadMedicationData(): Promise<void> {
  try {
    isLoading.set(true);

    const response = await fetch("/liste_amm.xls");
    const arrayBuffer = await response.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convert to array of objects
    // deno-lint-ignore no-explicit-any
    const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
    });

    // First row is headers
    const headers = jsonData[0];

    // Convert rows to objects
    const medications: Medication[] = jsonData.slice(1).map((row) => {
      // deno-lint-ignore no-explicit-any
      const obj: any = {};
      headers.forEach((header: string, index: number) => {
        obj[header] = row[index] || "";
      });
      return obj as Medication;
    });

    allMedications.set(medications);
    filteredMedications.set(medications);
  } catch (error) {
    console.error("Error loading medication data:", error);
    throw error;
  } finally {
    isLoading.set(false);
  }
}

export function searchMedications(
  searchTerm: string,
  allMeds: Medication[],
): Medication[] {
  if (!searchTerm.trim()) {
    return allMeds;
  }

  const term = searchTerm.toLowerCase();
  return allMeds.filter(
    (med) =>
      (med.Nom && med.Nom.toLowerCase().includes(term)) ||
      (med.DCI && med.DCI.toLowerCase().includes(term)) ||
      (med.Laboratoire && med.Laboratoire.toLowerCase().includes(term)) ||
      (med.Classe && med.Classe.toLowerCase().includes(term)) ||
      (med["Sous Classe"] && med["Sous Classe"].toLowerCase().includes(term)) ||
      (med.Forme && med.Forme.toLowerCase().includes(term)) ||
      (med.Indications && med.Indications.toLowerCase().includes(term)),
  );
}

export function applyFilter(
  meds: Medication[],
  filterType: string,
): Medication[] {
  if (filterType === "all") {
    return meds;
  }

  return meds.filter(
    (med) =>
      (med["G/P/B"] && med["G/P/B"] === filterType) ||
      (med.VEIC && med.VEIC === filterType),
  );
}

export async function loadPriceData(): Promise<void> {
  try {
    const response = await fetch("/latest.json");
    const jsonResponse = await response.json();

    // latest.json has format: { "data": [[row1], [row2], ...] }
    // Rows: ["NOM_COMMERCIAL", "DOSAGE", "FORME", "PRESENTATION", "PRIX_PUBLIC", "TARIF_REFERENCE", "DCI"]
    const prices: PriceData[] = jsonResponse.data.map((row: string[]) => {
      return {
        CODE_PCT: 0, // Not available in latest.json
        NOM_COMMERCIAL: row[0] || "",
        PRIX_PUBLIC: parseFloat(row[4]?.replace(",", ".")) || 0,
        TARIF_REFERENCE: parseFloat(row[5]?.replace(",", ".")) || 0,
        CATEGORIE: "", // Not available in latest.json
        DCI: row[6] || "",
        AP: "", // Not available in latest.json
      } as PriceData;
    });

    priceData.set(prices);
  } catch (error) {
    console.error("Error loading price data:", error);
  }
}

export function mergePriceData(
  medications: Medication[],
  prices: PriceData[],
): Medication[] {
  // Create a lookup map for faster matching
  const priceMap = new Map<string, PriceData>();

  prices.forEach((price) => {
    const key = `${price.DCI?.toUpperCase() || ""}-${
      price.NOM_COMMERCIAL?.toLowerCase() || ""
    }`;
    priceMap.set(key, price);
  });

  // Merge price data into medications
  return medications.map((med) => {
    const dci = med.DCI?.toUpperCase() || "";
    const nom = med.Nom?.toLowerCase() || "";

    // Try exact match first
    const key = `${dci}-${nom}`;
    let priceInfo = priceMap.get(key);

    // If no exact match, try to find by DCI and partial name match
    if (!priceInfo) {
      for (const [priceKey, price] of priceMap.entries()) {
        if (
          priceKey.startsWith(dci + "-") &&
          nom.includes(price.NOM_COMMERCIAL.toLowerCase().split(" ")[0])
        ) {
          priceInfo = price;
          break;
        }
      }
    }

    if (priceInfo) {
      return {
        ...med,
        PrixPublic: priceInfo.PRIX_PUBLIC,
        TarifReference: priceInfo.TARIF_REFERENCE,
      };
    }

    return med;
  });
}
