import * as XLSX from 'xlsx'

function normalizeRow(row) {
  // Accept multiple header styles from Excel.
  const styleName =
    row['Style Name'] ?? row['styleName'] ?? row['StyleName'] ?? row['STYLE NAME']
  const styleNumber =
    row['Style Number'] ??
    row['styleNumber'] ??
    row['StyleNumber'] ??
    row['STYLE NUMBER']
  const brandName =
    row['Brand Name'] ?? row['brandName'] ?? row['BrandName'] ?? row['BRAND NAME']

  return {
    styleName: String(styleName ?? '').trim(),
    styleNumber: String(styleNumber ?? '').trim(),
    brandName: String(brandName ?? '').trim(),
  }
}

function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function downloadStylesExcel(styles) {
  const rows = (styles || []).map((s) => ({
    'Style Name': s.styleName ?? '',
    'Style Number': s.styleNumber ?? '',
    'Brand Name': s.brandName ?? '',
  }))

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(rows)
  XLSX.utils.book_append_sheet(wb, ws, 'Styles')

  XLSX.writeFile(wb, 'styles.xlsx')
}

export async function importStylesFromExcelFile(file) {
  const buf = await file.arrayBuffer()
  const wb = XLSX.read(buf, { type: 'array' })
  const firstSheetName = wb.SheetNames?.[0]
  if (!firstSheetName) return []

  const ws = wb.Sheets[firstSheetName]
  const json = XLSX.utils.sheet_to_json(ws, { defval: '' })

  const imported = []
  for (const row of json) {
    const normalized = normalizeRow(row)
    if (!normalized.styleName || !normalized.styleNumber || !normalized.brandName) {
      continue
    }
    imported.push({
      id: uid(),
      styleName: normalized.styleName,
      styleNumber: normalized.styleNumber,
      brandName: normalized.brandName,
      image: '', // Excel import does not include images
    })
  }

  return imported
}

