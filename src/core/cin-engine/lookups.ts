import type {
  CinSegmentMeta,
  CompanyTypeInfo,
  NicDivisionInfo,
  RocCodeInfo,
} from './types';

export const RULESET_VERSION = '2026.02-mca-so4850e';
export const REFERENCE_DATASET_VERSION = '2026.02.16-roc47-cls12';

export const LEGACY_ROC_CURRENT_MAP: Readonly<Record<string, string>> = {
  OR: 'OD',
  TG: 'TS',
  UR: 'UT',
};

export const MIN_INCORP_YEAR = 1850;
export const CIN_LENGTH = 21;
export const LLPIN_CANONICAL_LENGTH = 8; // AAA-1234 (3 letters + hyphen + 4 digits)

export const FILESURE_CIN = 'U62013MH2023PTC411571';
export const SAMPLE_LISTED_CIN = 'L17110MH1973PLC019786';

/**
 * All 47 valid MCA State/UT & RoC jurisdiction codes (Positions 7–8 of CIN):
 * - 34 primary State/UT codes
 * - 6 current + legacy dual codes (OD/OR, TS/TG, UT/UR)
 * - 2 dedicated regional RoC codes (PN, TZ)
 * - 5 Feb 2026 MCA RoC Split codes under S.O. 4850(E) / S.O. 6112(E) (DC, UW, MR, ME, WR)
 * Note: DD & DN remain distinct MCA codes despite the 2020 UT merger.
 */
export const ROC_CODES = {
  AN: {
    code: 'AN',
    state: 'Andaman & Nicobar Islands',
    rocOffice: 'RoC Andaman & Nicobar (Port Blair)',
    category: 'standard',
  },
  AP: {
    code: 'AP',
    state: 'Andhra Pradesh',
    rocOffice: 'RoC Vijayawada',
    category: 'standard',
  },
  AR: {
    code: 'AR',
    state: 'Arunachal Pradesh',
    rocOffice: 'RoC Guwahati',
    category: 'standard',
  },
  AS: {
    code: 'AS',
    state: 'Assam',
    rocOffice: 'RoC Guwahati',
    category: 'standard',
  },
  BR: {
    code: 'BR',
    state: 'Bihar',
    rocOffice: 'RoC Patna',
    category: 'standard',
  },
  CH: {
    code: 'CH',
    state: 'Chandigarh',
    rocOffice: 'RoC Chandigarh',
    category: 'standard',
  },
  CT: {
    code: 'CT',
    state: 'Chhattisgarh',
    rocOffice: 'RoC Chhattisgarh (Bilaspur)',
    category: 'standard',
  },
  DD: {
    code: 'DD',
    state: 'Daman & Diu',
    rocOffice: 'RoC Goa / Daman & Diu',
    category: 'standard',
    note: 'Kept distinct from DN in MCA records after 2020 UT merger',
  },
  DL: {
    code: 'DL',
    state: 'Delhi (NCT)',
    rocOffice: 'RoC NCT of Delhi-I',
    category: 'standard',
  },
  DN: {
    code: 'DN',
    state: 'Dadra & Nagar Haveli',
    rocOffice: 'RoC Ahmedabad',
    category: 'standard',
    note: 'Kept distinct from DD in MCA records after 2020 UT merger',
  },
  GA: {
    code: 'GA',
    state: 'Goa',
    rocOffice: 'RoC Goa',
    category: 'standard',
  },
  GJ: {
    code: 'GJ',
    state: 'Gujarat',
    rocOffice: 'RoC Ahmedabad',
    category: 'standard',
  },
  HP: {
    code: 'HP',
    state: 'Himachal Pradesh',
    rocOffice: 'RoC Himachal Pradesh (Chandigarh)',
    category: 'standard',
  },
  HR: {
    code: 'HR',
    state: 'Haryana',
    rocOffice: 'RoC Haryana (Chandigarh)',
    category: 'standard',
  },
  JH: {
    code: 'JH',
    state: 'Jharkhand',
    rocOffice: 'RoC Ranchi',
    category: 'standard',
  },
  JK: {
    code: 'JK',
    state: 'Jammu & Kashmir',
    rocOffice: 'RoC Jammu',
    category: 'standard',
  },
  KA: {
    code: 'KA',
    state: 'Karnataka',
    rocOffice: 'RoC Bengaluru',
    category: 'standard',
  },
  KL: {
    code: 'KL',
    state: 'Kerala',
    rocOffice: 'RoC Ernakulam (Kochi)',
    category: 'standard',
  },
  LD: {
    code: 'LD',
    state: 'Lakshadweep',
    rocOffice: 'RoC Ernakulam',
    category: 'standard',
  },
  LH: {
    code: 'LH',
    state: 'Ladakh',
    rocOffice: 'RoC Jammu (Ladakh jurisdiction)',
    category: 'standard',
  },
  MH: {
    code: 'MH',
    state: 'Maharashtra',
    rocOffice: 'RoC Mumbai-I',
    category: 'standard',
  },
  ML: {
    code: 'ML',
    state: 'Meghalaya',
    rocOffice: 'RoC Shillong',
    category: 'standard',
  },
  MN: {
    code: 'MN',
    state: 'Manipur',
    rocOffice: 'RoC Guwahati',
    category: 'standard',
  },
  MP: {
    code: 'MP',
    state: 'Madhya Pradesh',
    rocOffice: 'RoC Gwalior',
    category: 'standard',
  },
  MZ: {
    code: 'MZ',
    state: 'Mizoram',
    rocOffice: 'RoC Guwahati',
    category: 'standard',
  },
  NL: {
    code: 'NL',
    state: 'Nagaland',
    rocOffice: 'RoC Guwahati',
    category: 'standard',
  },
  PB: {
    code: 'PB',
    state: 'Punjab',
    rocOffice: 'RoC Chandigarh',
    category: 'standard',
  },
  PY: {
    code: 'PY',
    state: 'Puducherry',
    rocOffice: 'RoC Puducherry',
    category: 'standard',
  },
  RJ: {
    code: 'RJ',
    state: 'Rajasthan',
    rocOffice: 'RoC Jaipur',
    category: 'standard',
  },
  SK: {
    code: 'SK',
    state: 'Sikkim',
    rocOffice: 'RoC Sikkim (Gangtok)',
    category: 'standard',
  },
  TN: {
    code: 'TN',
    state: 'Tamil Nadu',
    rocOffice: 'RoC Chennai',
    category: 'standard',
  },
  TR: {
    code: 'TR',
    state: 'Tripura',
    rocOffice: 'RoC Guwahati',
    category: 'standard',
  },
  UP: {
    code: 'UP',
    state: 'Uttar Pradesh',
    rocOffice: 'RoC Kanpur (UP-I)',
    category: 'standard',
  },
  WB: {
    code: 'WB',
    state: 'West Bengal',
    rocOffice: 'RoC Kolkata-I',
    category: 'standard',
  },
  // Current + Legacy Dual Codes (6)
  OD: {
    code: 'OD',
    state: 'Odisha',
    rocOffice: 'RoC Cuttack',
    category: 'current',
    note: 'Current code (replaces legacy OR)',
  },
  OR: {
    code: 'OR',
    state: 'Odisha',
    rocOffice: 'RoC Cuttack',
    category: 'legacy',
    note: 'Legacy pre-2011 spelling (Orissa); still valid on live CINs',
  },
  TS: {
    code: 'TS',
    state: 'Telangana',
    rocOffice: 'RoC Hyderabad',
    category: 'current',
    note: 'Current code (paired with legacy TG)',
  },
  TG: {
    code: 'TG',
    state: 'Telangana',
    rocOffice: 'RoC Hyderabad',
    category: 'legacy',
    note: 'Legacy / alternate Telangana code in MCA records',
  },
  UT: {
    code: 'UT',
    state: 'Uttarakhand',
    rocOffice: 'RoC Uttarakhand (Dehradun)',
    category: 'current',
    note: 'Current code (replaces legacy UR)',
  },
  UR: {
    code: 'UR',
    state: 'Uttarakhand',
    rocOffice: 'RoC Uttarakhand (Dehradun)',
    category: 'legacy',
    note: 'Legacy pre-2007 spelling (Uttaranchal); still valid on live CINs',
  },
  // Dedicated Regional RoCs (2)
  PN: {
    code: 'PN',
    state: 'Maharashtra',
    rocOffice: 'RoC Pune',
    category: 'regional',
    note: 'Dedicated regional RoC jurisdiction within Maharashtra',
  },
  TZ: {
    code: 'TZ',
    state: 'Tamil Nadu',
    rocOffice: 'RoC Coimbatore',
    category: 'regional',
    note: 'Dedicated regional RoC jurisdiction within Tamil Nadu',
  },
  // Feb 2026 MCA RoC Split — Notification S.O. 4850(E) / S.O. 6112(E), eff. 16 Feb 2026 (5)
  DC: {
    code: 'DC',
    state: 'Delhi (NCT)',
    rocOffice: 'RoC NCT of Delhi-II',
    category: 'feb-2026-split',
    note: 'S.O. 4850(E), eff. 16 Feb 2026 — Central, West, North, NW, NE Delhi & Shahdara',
  },
  UW: {
    code: 'UW',
    state: 'Uttar Pradesh',
    rocOffice: 'RoC UP-II (Noida)',
    category: 'feb-2026-split',
    note: 'S.O. 4850(E), eff. 16 Feb 2026 — 17 western UP districts carved from Kanpur',
  },
  MR: {
    code: 'MR',
    state: 'Maharashtra',
    rocOffice: 'RoC Mumbai-II (Navi Mumbai)',
    category: 'feb-2026-split',
    note: 'S.O. 4850(E), eff. 16 Feb 2026 — Thane, Raigad, Palghar, Nashik & adjoining districts',
  },
  ME: {
    code: 'ME',
    state: 'Maharashtra',
    rocOffice: 'RoC Nagpur',
    category: 'feb-2026-split',
    note: 'S.O. 4850(E), eff. 16 Feb 2026 — Vidarbha region districts',
  },
  WR: {
    code: 'WR',
    state: 'West Bengal',
    rocOffice: 'RoC Kolkata-II',
    category: 'feb-2026-split',
    note: 'S.O. 4850(E), eff. 16 Feb 2026 — West Bengal districts outside Kolkata district',
  },
} as const satisfies Readonly<Record<string, RocCodeInfo>>;

export type RocCode = keyof typeof ROC_CODES;

export const ROC_CODE_LIST: readonly RocCodeInfo[] = Object.values(ROC_CODES);

/**
 * All 12 valid MCA Company Type / Class codes (Positions 13–15 of CIN).
 */
export const COMPANY_TYPES = {
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    ownership: 'Private',
    description: 'Company limited by shares with restricted share transfer and up to 200 members.',
  },
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    ownership: 'Public',
    description: 'Public company that may be Listed (L) on an Indian exchange or Unlisted (U).',
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    ownership: 'Private (Single-member)',
    description: 'Private company incorporated with a single natural-person member and nominee.',
  },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit Company (Section 8)',
    ownership: 'Non-profit / Charitable',
    description: 'Section 8 company promoting commerce, art, science, education, or charity without dividends.',
  },
  GOI: {
    code: 'GOI',
    label: 'Government of India Company',
    ownership: 'Central Government',
    description: 'Company with >= 51% paid-up share capital held by the Central Government.',
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    ownership: 'State Government',
    description: 'Company with >= 51% paid-up share capital held by one or more State Governments.',
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of a Foreign Company',
    ownership: 'Foreign Subsidiary (Private)',
    description: 'Indian private company controlled by a body corporate incorporated outside India.',
  },
  FLC: {
    code: 'FLC',
    label: 'Financial Lease Company',
    ownership: 'Public Financial Lease',
    description: 'Public company registered under financial leasing classification.',
  },
  GAP: {
    code: 'GAP',
    label: 'General Association (Public)',
    ownership: 'Public Association',
    description: 'Public association or chamber registered under MCA general association class.',
  },
  GAT: {
    code: 'GAT',
    label: 'General Association (Private)',
    ownership: 'Private Association',
    description: 'Private association registered under MCA general association class.',
  },
  ULL: {
    code: 'ULL',
    label: 'Public Company with Unlimited Liability',
    ownership: 'Public Unlimited',
    description: 'Public company where member liability is not limited to unpaid share capital.',
  },
  ULT: {
    code: 'ULT',
    label: 'Private Company with Unlimited Liability',
    ownership: 'Private Unlimited',
    description: 'Private company where member liability is not limited to unpaid share capital.',
  },
} as const satisfies Readonly<Record<string, CompanyTypeInfo>>;

export type CompanyTypeCode = keyof typeof COMPANY_TYPES;

export const COMPANY_TYPE_LIST: readonly CompanyTypeInfo[] = Object.values(COMPANY_TYPES);

/**
 * 2-digit NIC division hints (first 2 digits of Pos 2–6).
 * Both NIC-2004 and NIC-2008 appear in live MCA records, so hints are strictly advisory.
 */
export const NIC_DIVISIONS = {
  '01': { division: '01', label: 'Crop & animal production, hunting' },
  '02': { division: '02', label: 'Forestry & logging' },
  '03': { division: '03', label: 'Fishing & aquaculture' },
  '05': { division: '05', label: 'Mining of coal & lignite' },
  '06': { division: '06', label: 'Extraction of crude petroleum & natural gas' },
  '07': { division: '07', label: 'Mining of metal ores' },
  '08': { division: '08', label: 'Other mining & quarrying' },
  '09': { division: '09', label: 'Mining support services' },
  '10': { division: '10', label: 'Manufacture of food products' },
  '11': { division: '11', label: 'Manufacture of beverages' },
  '12': { division: '12', label: 'Manufacture of tobacco products' },
  '13': { division: '13', label: 'Manufacture of textiles' },
  '14': { division: '14', label: 'Manufacture of wearing apparel' },
  '15': { division: '15', label: 'Manufacture of leather & related products' },
  '16': { division: '16', label: 'Manufacture of wood & cork products' },
  '17': {
    division: '17',
    label: 'Textiles (NIC-2004) / Paper & paper products (NIC-2008)',
    note: 'Dual meaning across legacy NIC-2004 vs NIC-2008 records',
  },
  '18': { division: '18', label: 'Printing & reproduction of recorded media' },
  '19': { division: '19', label: 'Coke & refined petroleum products' },
  '20': { division: '20', label: 'Chemicals & chemical products' },
  '21': { division: '21', label: 'Pharmaceuticals & medicinal products' },
  '22': { division: '22', label: 'Rubber & plastics products' },
  '23': { division: '23', label: 'Other non-metallic mineral products' },
  '24': { division: '24', label: 'Manufacture of basic metals' },
  '25': { division: '25', label: 'Fabricated metal products' },
  '26': { division: '26', label: 'Computer, electronic & optical products' },
  '27': { division: '27', label: 'Electrical equipment' },
  '28': { division: '28', label: 'Machinery & equipment n.e.c.' },
  '29': { division: '29', label: 'Motor vehicles, trailers & semi-trailers' },
  '30': { division: '30', label: 'Other transport equipment' },
  '31': { division: '31', label: 'Manufacture of furniture' },
  '32': { division: '32', label: 'Other manufacturing' },
  '33': { division: '33', label: 'Repair & installation of machinery' },
  '35': { division: '35', label: 'Electricity, gas, steam & air conditioning' },
  '36': { division: '36', label: 'Water collection, treatment & supply' },
  '37': { division: '37', label: 'Sewerage' },
  '38': { division: '38', label: 'Waste collection, treatment & recovery' },
  '39': { division: '39', label: 'Remediation & waste management services' },
  '41': { division: '41', label: 'Construction of buildings' },
  '42': { division: '42', label: 'Civil engineering' },
  '43': { division: '43', label: 'Specialized construction activities' },
  '45': { division: '45', label: 'Wholesale & retail trade of motor vehicles' },
  '46': { division: '46', label: 'Wholesale trade (except motor vehicles)' },
  '47': { division: '47', label: 'Retail trade (except motor vehicles)' },
  '49': { division: '49', label: 'Land transport & transport via pipelines' },
  '50': { division: '50', label: 'Water transport' },
  '51': { division: '51', label: 'Air transport' },
  '52': { division: '52', label: 'Warehousing & transport support activities' },
  '53': { division: '53', label: 'Postal & courier activities' },
  '55': { division: '55', label: 'Accommodation' },
  '56': { division: '56', label: 'Food & beverage service activities' },
  '58': { division: '58', label: 'Publishing activities' },
  '59': { division: '59', label: 'Film, video, TV & music production' },
  '60': { division: '60', label: 'Broadcasting & programming activities' },
  '61': { division: '61', label: 'Telecommunications' },
  '62': { division: '62', label: 'Computer programming, consultancy & IT services' },
  '63': { division: '63', label: 'Information service & data processing activities' },
  '64': { division: '64', label: 'Financial service activities' },
  '65': { division: '65', label: 'Insurance, reinsurance & pension funding' },
  '66': { division: '66', label: 'Auxiliary financial & insurance activities' },
  '68': { division: '68', label: 'Real estate activities' },
  '69': { division: '69', label: 'Legal & accounting activities' },
  '70': { division: '70', label: 'Head offices & management consultancy' },
  '71': { division: '71', label: 'Architecture, engineering & technical testing' },
  '72': {
    division: '72',
    label: 'Scientific R&D (NIC-2008) / Computer & related (NIC-2004)',
    note: 'Dual meaning across legacy NIC-2004 vs NIC-2008 records',
  },
  '73': { division: '73', label: 'Advertising & market research' },
  '74': { division: '74', label: 'Other professional, scientific & technical activities' },
  '75': { division: '75', label: 'Veterinary activities' },
  '77': { division: '77', label: 'Rental & leasing activities' },
  '78': { division: '78', label: 'Employment activities' },
  '79': { division: '79', label: 'Travel agency & tour operator activities' },
  '80': { division: '80', label: 'Security & investigation activities' },
  '81': { division: '81', label: 'Services to buildings & landscape activities' },
  '82': { division: '82', label: 'Office administrative & business support' },
  '84': { division: '84', label: 'Public administration & defence' },
  '85': { division: '85', label: 'Education' },
  '86': { division: '86', label: 'Human health activities' },
  '87': { division: '87', label: 'Residential care activities' },
  '88': { division: '88', label: 'Social work activities without accommodation' },
  '90': { division: '90', label: 'Creative, arts & entertainment activities' },
  '91': { division: '91', label: 'Libraries, archives, museums & cultural' },
  '92': { division: '92', label: 'Gambling & betting activities' },
  '93': { division: '93', label: 'Sports, amusement & recreation activities' },
  '94': { division: '94', label: 'Activities of membership organizations' },
  '95': { division: '95', label: 'Repair of computers & household goods' },
  '96': { division: '96', label: 'Other personal service activities' },
  '99': { division: '99', label: 'Extraterritorial organizations & bodies' },
} as const satisfies Readonly<Record<string, NicDivisionInfo>>;

export function getNicDivisionHint(nicCode: string): string {
  const division = nicCode.slice(0, 2);
  const entry = (NIC_DIVISIONS as Readonly<Record<string, NicDivisionInfo>>)[division];
  if (!entry) {
    return `Division ${division} (verify NIC-2004/2008 schedule)`;
  }
  return entry.label;
}

export const CIN_SEGMENTS_META: readonly CinSegmentMeta[] = [
  {
    id: 'listing',
    label: 'Listing Status',
    shortLabel: 'Listing',
    positions: 'Pos 1',
    length: 1,
    sliceStart: 0,
    sliceEnd: 1,
    example: 'L',
    rule: 'Strictly L or U',
    detail:
      'L indicates shares are listed on a recognized Indian stock exchange (NSE/BSE). U indicates an unlisted company. Changes automatically if a company lists or delists.',
  },
  {
    id: 'nic',
    label: 'Industry (NIC) Code',
    shortLabel: 'NIC Code',
    positions: 'Pos 2–6',
    length: 5,
    sliceStart: 1,
    sliceEnd: 6,
    example: '17110',
    rule: '5 ASCII digits (0–9)',
    detail:
      'National Industrial Classification of primary economic activity. Live MCA records include both NIC-2004 (e.g., 17110, 72900) and NIC-2008 (e.g., 62013) codes.',
  },
  {
    id: 'state',
    label: 'State / RoC Code',
    shortLabel: 'State / RoC',
    positions: 'Pos 7–8',
    length: 2,
    sliceStart: 6,
    sliceEnd: 8,
    example: 'MH',
    rule: '47 valid MCA codes',
    detail:
      'Identifies the Registrar of Companies (RoC) jurisdiction—including 34 standard codes, legacy/current pairs (OR/OD, TG/TS, UR/UT), regional RoCs (PN, TZ), and the 5 Feb 2026 split codes (DC, UW, MR, ME, WR).',
  },
  {
    id: 'year',
    label: 'Year of Incorporation',
    shortLabel: 'Year',
    positions: 'Pos 9–12',
    length: 4,
    sliceStart: 8,
    sliceEnd: 12,
    example: '1973',
    rule: '1850 to current year',
    detail:
      '4-digit calendar year the company was incorporated. Validated dynamically against the current year so future years are flagged automatically.',
  },
  {
    id: 'class',
    label: 'Company Type / Class',
    shortLabel: 'Class',
    positions: 'Pos 13–15',
    length: 3,
    sliceStart: 12,
    sliceEnd: 15,
    example: 'PLC',
    rule: '12 MCA class codes',
    detail:
      'Legal ownership & liability class: PTC, PLC, OPC, NPL (Section 8), GOI, SGC, FTC, FLC, GAP, GAT, ULL, or ULT.',
  },
  {
    id: 'serial',
    label: 'Registration Number',
    shortLabel: 'Reg No.',
    positions: 'Pos 16–21',
    length: 6,
    sliceStart: 15,
    sliceEnd: 21,
    example: '019786',
    rule: '6 ASCII digits (0–9)',
    detail:
      'Sequential 6-digit registration number allotted by the jurisdictional RoC. Retained even when a company remaps under S.O. 4850(E).',
  },
] as const;

export const MIXED_SAMPLE_BATCH = [
  FILESURE_CIN,
  SAMPLE_LISTED_CIN,
  'U72900DC2026PTC501204',
  'U62013UW2026OPC402819',
  'U45100MR2026PLC309112',
  'U21001ME2026FTC104556',
  'U85110WR2026NPL208334',
  'U15412OR1998PTC005412',
  'U74999TG2016PLC112233',
  'U40101UR2005GOI009876',
  'U62099PN2021PTC204810',
  'U17111TZ2019PTC032145',
  'AAA-1234',
  'AAB-5678',
  'AAC1234',
  'U62O13MH2023PTC411571',
  'X17110ZZ2099XYZ01978A',
  FILESURE_CIN,
].join('\n');

export const EDGE_CASES_SAMPLE_BATCH = [
  '\uFEFF"u62013mh2023ptc411571",',
  '  \u200B  l17110mh1973plc019786 ; ',
  'L17110 MH1973PLC019786',
  'AAC1234',
  'aaa-12o4',
  'U62O13MH2O23PTC411571',
  'X17110ZZ2099XYZ01978A',
  'U62013MH1849PTC411571',
  'U62013MH2023PTC411',
  'U62013MH2023PTC41157199',
  'CIN',
  'L17110MH1973PLC019786',
].join('\r\n');

export function generateLargeSampleBatch(count = 1000, referenceYear = new Date().getFullYear()): string {
  const rocs = ROC_CODE_LIST.map((r) => r.code);
  const classes = COMPANY_TYPE_LIST.map((c) => c.code);
  const nics = ['62013', '17110', '72900', '21001', '45100', '64990', '85110', '68100', '41001', '29100'];
  const lines: string[] = [FILESURE_CIN, SAMPLE_LISTED_CIN];

  for (let i = 2; i < count; i++) {
    const mod = i % 25;
    if (mod === 0) {
      // Valid LLPIN
      const a = String.fromCharCode(65 + (i % 26));
      const b = String.fromCharCode(65 + ((i * 3) % 26));
      const c = String.fromCharCode(65 + ((i * 7) % 26));
      lines.push(`${a}${b}${c}-${String((1000 + i) % 10000).padStart(4, '0')}`);
    } else if (mod === 11) {
      // Missing-hyphen LLPIN
      const a = String.fromCharCode(65 + (i % 26));
      const b = String.fromCharCode(65 + ((i * 5) % 26));
      const c = String.fromCharCode(65 + ((i * 2) % 26));
      lines.push(`${a}${b}${c}${String((2000 + i) % 10000).padStart(4, '0')}`);
    } else if (mod === 17) {
      // Multi-error invalid CIN
      lines.push(`Z${String(10000 + i).slice(0, 4)}OZZ${referenceYear + 2}BAD${String(i).padStart(6, '0')}`);
    } else if (mod === 23) {
      // Duplicate FileSure CIN
      lines.push(FILESURE_CIN);
    } else {
      const listing = i % 9 === 0 ? 'L' : 'U';
      const nic = nics[i % nics.length] ?? '62013';
      const roc = rocs[i % rocs.length] ?? 'MH';
      const year = 1970 + (i % Math.max(1, referenceYear - 1969));
      const cls = listing === 'L' ? 'PLC' : (classes[i % classes.length] ?? 'PTC');
      const serial = String(100000 + i).slice(-6);
      lines.push(`${listing}${nic}${roc}${year}${cls}${serial}`);
    }
  }

  return lines.join('\n');
}
