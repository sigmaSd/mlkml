export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

export function formatExcelDate(excelDate: number | string): string {
  if (typeof excelDate === "string") {
    return excelDate;
  }

  // Excel dates are stored as numbers (days since 1900-01-01)
  const jsDate = new Date((excelDate - 25569) * 86400 * 1000);
  return jsDate.toLocaleDateString("fr-FR");
}

export function groupByDCI(medications: any[]): [string, any[]][] {
  const dciGroups: Record<string, any[]> = {};

  medications.forEach((med) => {
    const dci = med.DCI || "Sans DCI";
    if (!dciGroups[dci]) {
      dciGroups[dci] = [];
    }
    dciGroups[dci].push(med);
  });

  return Object.entries(dciGroups).sort((a, b) => b[1].length - a[1].length);
}

export function groupByClass(medications: any[]): [string, any[]][] {
  const classGroups: Record<string, any[]> = {};

  medications.forEach((med) => {
    const className = med.Classe || "Non classifié";
    if (!classGroups[className]) {
      classGroups[className] = [];
    }
    classGroups[className].push(med);
  });

  return Object.entries(classGroups).sort((a, b) => b[1].length - a[1].length);
}
