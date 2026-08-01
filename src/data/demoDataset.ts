import { SalesRecord, ParsedDataset, DataQualityMetrics } from '../types';

const COMPANIES = [
  'Apex Pharmaceuticals',
  'Zen Health Products',
  'Sun Life Sciences',
  'Nexus Healthcare',
  'Crest Consumer Goods',
  'Nova Tech Pharma',
];

const PARTIES = [
  'Apollo Pharmacy Ltd',
  'MedPlus Retail Chains',
  'Mahaveer Chemist & Agencies',
  'Vardhman Health Distributors',
  'Sunrise Pharma Traders',
  'Wellness Forever Medicare',
  'Balaji Agencies & Medical',
  'New India Pharma Depot',
  'Royal Medicos Distributors',
  'Shree Ram Pharma',
  'City Care Medical Store',
  'Metro Life Sciences',
  'National Drug House',
  'Reliable Healthcare Depot',
  'Prime Distributing Co',
  'Om Medical Agencies',
  'Sai Krupa Enterprises',
  'Kothari Pharma Distribution',
  'Global Remedies',
  'Star Medicare Suppliers',
  'Swastik Pharma Sales',
  'Jain Medical & Surgical',
  'Universal Health Supplies',
  'Noble Pharma Wholesale',
  'Frontier Healthcare Retail',
];

const PRODUCTS_BY_COMPANY: Record<string, { name: string; mrp: number; baseTaxRate: number }[]> = {
  'Apex Pharmaceuticals': [
    { name: 'Paracetamol 650mg Tabs (Strip 15s)', mrp: 35.0, baseTaxRate: 0.12 },
    { name: 'Amoxicillin 500mg Caps (Strip 10s)', mrp: 120.0, baseTaxRate: 0.12 },
    { name: 'Azithromycin 500mg Tabs (Strip 5s)', mrp: 145.0, baseTaxRate: 0.12 },
    { name: 'Cefixime 200mg Tabs (Strip 10s)', mrp: 195.0, baseTaxRate: 0.12 },
    { name: 'Pantoprazole 40mg (Strip 15s)', mrp: 110.0, baseTaxRate: 0.12 },
    { name: 'Montelukast & Levocetirizine (10s)', mrp: 165.0, baseTaxRate: 0.12 },
    { name: 'Apex Multivitamin Capsules (30s)', mrp: 280.0, baseTaxRate: 0.18 },
    { name: 'Calcium + Vit D3 Tablets (30s)', mrp: 210.0, baseTaxRate: 0.18 },
  ],
  'Zen Health Products': [
    { name: 'Zen Herbal Cough Syrup 100ml', mrp: 95.0, baseTaxRate: 0.12 },
    { name: 'Diabetic Care Powder 400g', mrp: 540.0, baseTaxRate: 0.18 },
    { name: 'Protein Supplement Powder 500g', mrp: 680.0, baseTaxRate: 0.18 },
    { name: 'Omega 3 Fish Oil Capsules (60s)', mrp: 750.0, baseTaxRate: 0.18 },
    { name: 'Zen Antacid Liquid Mint 200ml', mrp: 130.0, baseTaxRate: 0.12 },
    { name: 'Glucose Energy Drink Powder 500g', mrp: 160.0, baseTaxRate: 0.18 },
  ],
  'Sun Life Sciences': [
    { name: 'Metformin 500mg SR (Strip 15s)', mrp: 48.0, baseTaxRate: 0.12 },
    { name: 'Atorvastatin 10mg Tabs (Strip 15s)', mrp: 135.0, baseTaxRate: 0.12 },
    { name: 'Amlodipine 5mg Tabs (Strip 15s)', mrp: 42.0, baseTaxRate: 0.12 },
    { name: 'Telmisartan 40mg Tabs (Strip 15s)', mrp: 98.0, baseTaxRate: 0.12 },
    { name: 'Glimepiride 2mg Tabs (Strip 15s)', mrp: 85.0, baseTaxRate: 0.12 },
    { name: 'Rosuvastatin 10mg Tabs (Strip 10s)', mrp: 175.0, baseTaxRate: 0.12 },
  ],
  'Nexus Healthcare': [
    { name: 'Nexus Hand Sanitizer 500ml Pump', mrp: 250.0, baseTaxRate: 0.18 },
    { name: 'N95 Respirator Mask (Pack of 5)', mrp: 350.0, baseTaxRate: 0.12 },
    { name: 'Digital Infrared Thermometer', mrp: 1850.0, baseTaxRate: 0.18 },
    { name: 'Pulse Oximeter Fingertip Monitor', mrp: 1490.0, baseTaxRate: 0.18 },
    { name: 'Surgical Gloves Powdered (Box 100)', mrp: 650.0, baseTaxRate: 0.12 },
    { name: 'Antiseptic Solution 500ml', mrp: 180.0, baseTaxRate: 0.12 },
  ],
  'Crest Consumer Goods': [
    { name: 'Crest Antibacterial Soap (125g x 3)', mrp: 165.0, baseTaxRate: 0.18 },
    { name: 'Herbal Toothpaste 150g Tube', mrp: 115.0, baseTaxRate: 0.18 },
    { name: 'Baby Care Moisturizing Lotion 200ml', mrp: 290.0, baseTaxRate: 0.18 },
    { name: 'Hydrating Face Wash 100ml', mrp: 195.0, baseTaxRate: 0.18 },
    { name: 'Disinfectant Surface Spray 300ml', mrp: 275.0, baseTaxRate: 0.18 },
  ],
  'Nova Tech Pharma': [
    { name: 'Nova Eye Drops Relief 10ml', mrp: 85.0, baseTaxRate: 0.12 },
    { name: 'Nasal Spray Decongestant 15ml', mrp: 125.0, baseTaxRate: 0.12 },
    { name: 'Diclofenac Pain Relief Gel 50g', mrp: 140.0, baseTaxRate: 0.12 },
    { name: 'Oral Rehydration Salts (Pack 10)', mrp: 90.0, baseTaxRate: 0.12 },
    { name: 'Fungal Skin Cream 30g', mrp: 135.0, baseTaxRate: 0.12 },
  ],
};

const TYPES = ['GST Sales', 'Tax Invoice', 'Stockist Sale', 'Direct Sale', 'Return'];

const MONTH_NAMES = [
  'January 2026',
  'February 2026',
  'March 2026',
  'April 2026',
  'May 2026',
  'June 2026',
  'July 2026',
  'August 2026',
];

/**
 * Seeded pseudo-random number generator for reproducible high-volume sample data
 */
function createSeededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function generateDemoDataset(targetRecordCount = 3500): ParsedDataset {
  const rand = createSeededRandom(42);
  const records: SalesRecord[] = [];

  let currentBillNum = 10001;
  const totalBills = Math.floor(targetRecordCount / 2.2);

  let recordId = 1;

  for (let b = 0; b < totalBills; b++) {
    currentBillNum++;
    const billNo = `BILL-2026-${currentBillNum}`;

    const partyName = PARTIES[Math.floor(rand() * PARTIES.length)];

    // Assign month and date
    const monthIndex = Math.floor(rand() * MONTH_NAMES.length);
    const monthName = MONTH_NAMES[monthIndex];

    const day = Math.floor(rand() * 28) + 1;
    const monthNum = String(monthIndex + 1).padStart(2, '0');
    const dateStr = `2026-${monthNum}-${String(day).padStart(2, '0')}`;

    const saleType = rand() > 0.04 ? TYPES[Math.floor(rand() * 3)] : 'Return';
    const isReturn = saleType === 'Return';

    // Invoice has 1 to 5 line items
    const itemCount = Math.floor(rand() * 4) + 1;

    // Pick 1 or 2 companies for this invoice
    const primaryCompany = COMPANIES[Math.floor(rand() * COMPANIES.length)];
    const productsList = PRODUCTS_BY_COMPANY[primaryCompany];

    for (let i = 0; i < itemCount; i++) {
      const prod = productsList[Math.floor(rand() * productsList.length)];

      const qtyMultiplier = isReturn ? -1 : 1;
      const rawQty = (Math.floor(rand() * 25) + 1) * 10;
      const qty = rawQty * qtyMultiplier;

      const discountRate = rand() * 0.15; // 0-15% discount off MRP
      const unitPrice = prod.mrp * (1 - discountRate);

      const taxableAmount = Math.round(qty * unitPrice * 100) / 100;
      const taxAmount = Math.round(taxableAmount * prod.baseTaxRate * 100) / 100;
      const billAmount = Math.round((taxableAmount + taxAmount) * 100) / 100;

      records.push({
        id: `REC-${recordId++}`,
        partyName,
        billNo,
        date: dateStr,
        month: monthName,
        type: saleType,
        itemName: prod.name,
        mrp: prod.mrp,
        qty,
        taxableAmount,
        taxAmount,
        billAmount,
        companyName: primaryCompany,
        rawRowNumber: recordId,
      });
    }
  }

  const dataQuality: DataQualityMetrics = {
    totalRows: records.length,
    validRows: records.length,
    invalidRows: 0,
    blankParties: 0,
    blankBillNumbers: 0,
    blankDates: 0,
    invalidDates: 0,
    invalidQty: 0,
    invalidSales: 0,
    duplicateLineItems: 0,
    duplicateInvoices: Math.max(0, records.length - totalBills),
    warnings: [
      'Demo dataset loaded successfully with complete 12-column party-wise sale structure.',
      'Dataset contains multi-item invoices where Bill No# is repeated across line items.',
    ],
  };

  return {
    records,
    dataQuality,
    lastUpdated: new Date().toISOString(),
    source: 'demo',
  };
}
