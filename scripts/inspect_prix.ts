import * as XLSX from "npm:xlsx@0.18.5";

const fileData = await Deno.readFile("public/liste_med_prix.xls");
const workbook = XLSX.read(fileData, { type: "array" });

console.log("Sheet Names:", workbook.SheetNames);

const firstSheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[firstSheetName];

// Convert to array of objects
const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
  header: 1,
});

console.log("\nHeaders:", jsonData[0]);
console.log("\nFirst 3 rows:");
jsonData.slice(1, 4).forEach((row, i) => {
  console.log(`\nRow ${i + 1}:`, row);
});

console.log("\nTotal rows:", jsonData.length - 1);
