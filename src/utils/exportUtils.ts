import * as XLSX from 'xlsx';
import { SalesRecord } from '../types';

export function exportToExcel(records: SalesRecord[], filename = 'Sales_Report_Filtered.xlsx') {
  const exportData = records.map((r) => ({
    'Party Name': r.partyName,
    'Bill No#': r.billNo,
    'Date': r.date,
    'Month': r.month,
    'Type': r.type,
    'Item Name': r.itemName,
    'MRP': r.mrp,
    'Qty': r.qty,
    'Taxable Amount': r.taxableAmount,
    'Tax Amount': r.taxAmount,
    'Bill Amount': r.billAmount,
    'Company Name': r.companyName,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'party_wise_sale_analysis');

  XLSX.writeFile(workbook, filename);
}

export function exportToCSV(records: SalesRecord[], filename = 'Sales_Report_Filtered.csv') {
  const exportData = records.map((r) => ({
    'Party Name': r.partyName,
    'Bill No#': r.billNo,
    'Date': r.date,
    'Month': r.month,
    'Type': r.type,
    'Item Name': r.itemName,
    'MRP': r.mrp,
    'Qty': r.qty,
    'Taxable Amount': r.taxableAmount,
    'Tax Amount': r.taxAmount,
    'Bill Amount': r.billAmount,
    'Company Name': r.companyName,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const csvOutput = XLSX.utils.sheet_to_csv(worksheet);

  const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
