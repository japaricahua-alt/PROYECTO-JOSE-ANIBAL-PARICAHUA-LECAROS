import * as XLSX from "xlsx";
import Papa from "papaparse";
import { Sale } from "../types";
import { parse, isValid } from "date-fns";

export async function parseFile(file: File): Promise<Sale[]> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "csv") {
    return parseCSV(file);
  } else if (["xls", "xlsx"].includes(extension || "")) {
    return parseExcel(file);
  } else {
    throw new Error("Formato de archivo no soportado. Use .csv, .xls o .xlsx");
  }
}

function normalizeHeader(h: any): string {
  return String(h || "")
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "");
}

function mapRowsToSales(rows: any[][]): Sale[] {
  // Buscar la fila de encabezados (la primera que contenga palabras clave)
  let headerIndex = -1;
  for (let i = 0; i < Math.min(rows.length, 20); i++) {
    const row = (rows[i] || []).map(normalizeHeader);
    if (row.some(h => ["cliente", "ventas", "fecha", "pais", "producto"].includes(h))) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1 || rows.length <= headerIndex + 1) return [];

  const headers = rows[headerIndex].map(normalizeHeader);
  
  const findIndex = (targets: string[]) => {
    return headers.findIndex(h => targets.some(t => h.includes(t) || t.includes(h)));
  };

  const indices = {
    cliente: findIndex(["cliente", "customer"]),
    pais: findIndex(["pais", "country", "nacion"]),
    canal: findIndex(["canal", "channel"]),
    formaPago: findIndex(["formadepago", "formapago", "paymentmethod", "payment"]),
    producto: findIndex(["producto", "product", "item"]),
    vendedor: findIndex(["vendedor", "seller", "salesperson"]),
    fecha: findIndex(["fecha", "date"]),
    ventas: findIndex(["ventas", "sales", "total", "monto"]),
    cantidad: findIndex(["cantidad", "quantity", "qty", "unidades"]),
  };

  return rows.slice(headerIndex + 1)
    .filter(row => row && row.length > 0 && row.some(cell => cell !== null && cell !== undefined && cell !== ""))
    .map((row, index) => {
      const getValue = (idx: number) => (idx !== -1 ? row[idx] : undefined);
      
      return {
        id: `sale-${index}-${Date.now()}`,
        cliente: String(getValue(indices.cliente) ?? ""),
        pais: String(getValue(indices.pais) ?? ""),
        canal: String(getValue(indices.canal) ?? ""),
        formaPago: String(getValue(indices.formaPago) ?? ""),
        producto: String(getValue(indices.producto) ?? ""),
        vendedor: String(getValue(indices.vendedor) ?? ""),
        fecha: parseDate(getValue(indices.fecha)),
        ventas: Number(String(getValue(indices.ventas) ?? "0").replace(/[^0-9.-]/g, "")),
        cantidad: Number(String(getValue(indices.cantidad) ?? "0").replace(/[^0-9.-]/g, "")),
      };
    });
}

function parseCSV(file: File): Promise<Sale[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          resolve(mapRowsToSales(results.data as any[][]));
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });
}

async function parseExcel(file: File): Promise<Sale[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

  return mapRowsToSales(rows);
}

function parseDate(dateValue: any): Date {
  if (dateValue instanceof Date) return dateValue;
  
  if (typeof dateValue === "number") {
    // Manejar fechas de Excel (número de días desde 1900)
    return new Date((dateValue - 25569) * 86400 * 1000);
  }

  const dateStr = String(dateValue).trim();
  if (!dateStr) return new Date();
  
  // Intentar varios formatos comunes
  const formats = ["yyyy-MM-dd", "dd/MM/yyyy", "MM/dd/yyyy", "dd-MM-yyyy"];
  for (const fmt of formats) {
    const parsed = parse(dateStr, fmt, new Date());
    if (isValid(parsed)) return parsed;
  }

  const fallback = new Date(dateStr);
  return isValid(fallback) ? fallback : new Date();
}
