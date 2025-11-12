import * as XLSX from "xlsx";
import type { Medication } from "./types";
import { allMedications, filteredMedications, isLoading } from "./stores";

export async function loadMedicationData(): Promise<void> {
  try {
    isLoading.set(true);

    const response = await fetch("/liste_amm.xls");
    const arrayBuffer = await response.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convert to array of objects
    const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
    });

    // First row is headers
    const headers = jsonData[0];

    // Convert rows to objects
    const medications: Medication[] = jsonData.slice(1).map((row) => {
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
