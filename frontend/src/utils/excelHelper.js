import * as XLSX from 'xlsx';

/**
 * Universal Excel (.xlsx) and CSV export utility
 */
export const exportToExcel = (data, fileName = 'export', sheetName = 'Sheet1') => {
  if (!Array.isArray(data) || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  const worksheet = Array.isArray(data[0])
    ? XLSX.utils.aoa_to_sheet(data)
    : XLSX.utils.json_to_sheet(data);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  const safeFileName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  XLSX.writeFile(workbook, safeFileName);
};

export const exportToCSV = (data, fileName = 'export') => {
  if (!Array.isArray(data) || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  const worksheet = Array.isArray(data[0])
    ? XLSX.utils.aoa_to_sheet(data)
    : XLSX.utils.json_to_sheet(data);

  const csvContent = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Download sample import template in either Excel (.xlsx) or CSV format
 */
export const downloadTemplate = (columns = [], sampleData = [], baseFileName = 'Template', format = 'xlsx') => {
  const data = sampleData.length > 0 ? sampleData : [columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {})];

  if (format === 'csv') {
    exportToCSV(data, `${baseFileName}_Template.csv`);
  } else {
    exportToExcel(data, `${baseFileName}_Template.xlsx`, 'Template');
  }
};

/**
 * Parse an uploaded .xlsx, .xls, or .csv file into JSON rows and column headers
 */
export const parseSpreadsheetFile = async (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided'));
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target.result;
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];

        if (!firstSheetName) {
          throw new Error('Workbook contains no sheets.');
        }

        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        // Normalize header keys (trim whitespace and lower-case comparison helper)
        const normalizedRows = rawJson.map((row) => {
          const cleanRow = {};
          Object.keys(row).forEach((k) => {
            const cleanKey = k.trim();
            cleanRow[cleanKey] = typeof row[k] === 'string' ? row[k].trim() : row[k];
          });
          return cleanRow;
        });

        const headers = normalizedRows.length > 0 ? Object.keys(normalizedRows[0]) : [];

        resolve({
          fileName: file.name,
          fileSize: file.size,
          rowCount: normalizedRows.length,
          headers,
          rows: normalizedRows,
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);

    reader.readAsArrayBuffer(file);
  });
};
