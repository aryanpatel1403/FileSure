# Indian MCA CIN & LLPIN Specification (Canonical Knowledge Base)

> **Status:** Authoritative single source of truth for `src/core/cin-engine/`.
> **Regulatory Basis:** Companies Act, 2013 Section 7(3) (CIN), Limited Liability Partnership Act, 2008 (LLPIN), and MCA Notification S.O. 4850(E) / S.O. 6112(E) effective 16 February 2026.

---

## 1. Corporate Identity Number (CIN)

Every Indian company registered with the Ministry of Corporate Affairs (MCA) receives a **21-character alphanumeric CIN**—distinct from PAN, TAN, GSTIN, DIN, FCRN (Foreign Company Registration Number), and tax Challan CIN.

**Reference Examples:**
- `L17110MH1973PLC019786` — Listed, NIC `17110` (textiles), Maharashtra (`MH`), 1973, Public Limited (`PLC`), Reg `019786`.
- `U62013MH2023PTC411571` — **Filesure India Private Limited**: Unlisted, NIC `62013` (computer programming/IT), Maharashtra (`MH`), 2023, Private Limited (`PTC`), Reg `411571`.

### 1.1 Six Fixed Positional Segments (1-Based Indexing)

| Positions (1-based) | Slice `[start, end)` (0-based) | Length | Segment | Validation Rule |
|---|---|---|---|---|
| **1** | `[0, 1)` | 1 letter | Listing Status | Strictly `L` (Listed on an Indian stock exchange) or `U` (Unlisted) |
| **2–6** | `[1, 6)` | 5 digits | Industry (NIC) Code | ASCII digits `0–9` only. Both NIC-2004 and NIC-2008 appear in live MCA records |
| **7–8** | `[6, 8)` | 2 letters | State / UT & RoC Code | Must match one of the **47 valid MCA codes** in Section 1.2 |
| **9–12** | `[8, 12)` | 4 digits | Year of Incorporation | ASCII digits `0–9` only; range **`1850` to `new Date().getFullYear()`** (computed dynamically; inject `referenceYear` in tests—never hardcode upper bound) |
| **13–15** | `[12, 15)` | 3 letters | Company Type / Class | Must match one of the **12 valid MCA codes** in Section 1.3 |
| **16–21** | `[15, 21)` | 6 digits | Registration Number | ASCII digits `0–9` only; sequential serial allotted by jurisdictional RoC |

---

### 1.2 All 47 Valid MCA State / UT & RoC Codes (Positions 7–8)

The 2-letter code identifies the **Registrar of Companies (RoC) jurisdiction**, not merely the state. Omitting legacy or regional codes produces false negatives on real Indian companies.

> **Count Verification:** `34` primary codes + `6` current/legacy dual codes (`OD/OR`, `TS/TG`, `UT/UR`) + `2` dedicated regional RoCs (`PN`, `TZ`) + `5` Feb 2026 split codes (`DC`, `UW`, `MR`, `ME`, `WR`) = **47 unique valid 2-letter codes**. Note: `DD` and `DN` remain separate MCA codes despite the 2020 UT merger, so `34 + 3 current (OD, TS, UT) = 37` current state/UT codes.

#### A. Primary State & UT Codes (34 codes)

| Code | State / Union Territory | Default Jurisdictional RoC |
|---|---|---|
| `AN` | Andaman & Nicobar Islands | RoC Andaman & Nicobar (Port Blair) |
| `AP` | Andhra Pradesh | RoC Vijayawada |
| `AR` | Arunachal Pradesh | RoC Guwahati |
| `AS` | Assam | RoC Guwahati |
| `BR` | Bihar | RoC Patna |
| `CH` | Chandigarh | RoC Chandigarh |
| `CT` | Chhattisgarh | RoC Chhattisgarh (Bilaspur) |
| `DD` | Daman & Diu | RoC Goa / Daman & Diu |
| `DL` | Delhi (NCT) | RoC NCT of Delhi-I (Delhi & NCR) |
| `DN` | Dadra & Nagar Haveli | RoC Ahmedabad (legacy UT code) |
| `GA` | Goa | RoC Goa |
| `GJ` | Gujarat | RoC Ahmedabad |
| `HP` | Himachal Pradesh | RoC Himachal Pradesh (Chandigarh) |
| `HR` | Haryana | RoC Haryana (Chandigarh) |
| `JH` | Jharkhand | RoC Ranchi |
| `JK` | Jammu & Kashmir | RoC Jammu |
| `KA` | Karnataka | RoC Bengaluru |
| `KL` | Kerala | RoC Ernakulam (Kochi) |
| `LD` | Lakshadweep | RoC Ernakulam |
| `LH` | Ladakh | RoC Jammu (Ladakh jurisdiction) |
| `MH` | Maharashtra | RoC Mumbai-I |
| `ML` | Meghalaya | RoC Shillong |
| `MN` | Manipur | RoC Guwahati |
| `MP` | Madhya Pradesh | RoC Gwalior |
| `MZ` | Mizoram | RoC Guwahati |
| `NL` | Nagaland | RoC Guwahati |
| `PB` | Punjab | RoC Chandigarh |
| `PY` | Puducherry | RoC Puducherry |
| `RJ` | Rajasthan | RoC Jaipur |
| `SK` | Sikkim | RoC Sikkim (Gangtok) |
| `TN` | Tamil Nadu | RoC Chennai |
| `TR` | Tripura | RoC Guwahati |
| `UP` | Uttar Pradesh | RoC Kanpur (UP-I) |
| `WB` | West Bengal | RoC Kolkata-I |

#### B. Current + Legacy Dual Codes (6 codes)

| Code | State | Status | Note |
|---|---|---|---|
| `OD` | Odisha | Current | RoC Cuttack |
| `OR` | Odisha | Legacy | Pre-2011 spelling ("Orissa"); still present in live CINs |
| `TS` | Telangana | Current | RoC Hyderabad |
| `TG` | Telangana | Legacy / Alt | Appears in older/transition Telangana filings |
| `UT` | Uttarakhand | Current | RoC Uttarakhand (Dehradun) |
| `UR` | Uttarakhand | Legacy | Pre-2007 spelling ("Uttaranchal"); still present in live CINs |

#### C. Dedicated Regional RoC Codes (2 codes)

| Code | State | Jurisdictional RoC |
|---|---|---|
| `PN` | Maharashtra | RoC Pune |
| `TZ` | Tamil Nadu | RoC Coimbatore |

#### D. February 2026 MCA RoC Split Codes (5 codes)

> **Regulatory Basis:** MCA Notification **S.O. 4850(E)** (issued 23 Oct 2025, amended by S.O. 6112(E)), effective **16 February 2026** (Section 396, Companies Act, 2013).

| Code | State / UT | Newly Carved RoC Jurisdiction |
|---|---|---|
| `DC` | Delhi (NCT) | RoC NCT of Delhi-II (Central, West, North, Northwest, Northeast Delhi, Shahdara) |
| `UW` | Uttar Pradesh | RoC UP-II, Noida (17 western UP districts carved from RoC Kanpur) |
| `MR` | Maharashtra | RoC Mumbai-II, Navi Mumbai (Thane, Raigad, Palghar, Nashik, etc.) |
| `ME` | Maharashtra | RoC Nagpur (Vidarbha region districts) |
| `WR` | West Bengal | RoC Kolkata-II (remaining WB districts outside Kolkata district) |

*Note for UI/Inspector:* Mark `OR`, `TG`, `UR` with a subtle `Legacy Code` badge and `DC`, `UW`, `MR`, `ME`, `WR` with a `Feb 2026 RoC Split` badge.

---

### 1.3 All 12 Valid MCA Company Type / Class Codes (Positions 13–15)

| Code | Official Description | Ownership / Liability Category |
|---|---|---|
| `PTC` | Private Limited Company | Private |
| `PLC` | Public Limited Company (may be `L` Listed or `U` Unlisted) | Public |
| `OPC` | One Person Company | Private (Single-member) |
| `NPL` | Not-for-Profit Company (Section 8) | Charitable / Non-profit |
| `GOI` | Government of India Company | Central Government |
| `SGC` | State Government Company | State Government |
| `FTC` | Subsidiary of a Foreign Company (Private) | Foreign Subsidiary |
| `FLC` | Financial Lease Company (Public) | Public Financial Lease |
| `GAP` | General Association (Public) | Public Association |
| `GAT` | General Association (Private) | Private Association |
| `ULL` | Public Company with Unlimited Liability | Public Unlimited |
| `ULT` | Private Company with Unlimited Liability | Private Unlimited |

---

### 1.4 NIC Industry Code Division Hints (First 2 Digits of Pos 2–6)

Because MCA records span both **NIC-2004** and **NIC-2008**, the engine MUST accept any 5 ASCII digits (`00000–99999`) as structurally valid and display a **non-blocking, approximate 2-digit division hint** (e.g., `62 → Computer programming, consultancy & related activities`).

Common divisions to include in `src/core/cin-engine/nic-divisions.ts` (labelled as `"NIC-2008 division hint"` / fallback `"Division XX (verify NIC-2004/2008 schedule)"`):
- `01–03`: Agriculture, forestry & fishing
- `05–09`: Mining & quarrying
- `10–33`: Manufacturing (`10–12` Food/Beverages/Tobacco, `13–15` Textiles/Apparel/Leather, `17` Textiles (NIC-2004) / Paper (NIC-2008), `20–21` Chemicals/Pharma, `24–25` Metals, `26–28` Electronics/Electrical/Machinery, `29–30` Motor vehicles & transport)
- `35`: Electricity, gas, steam & air conditioning supply
- `36–39`: Water supply, sewerage & waste management
- `41–43`: Construction & civil engineering
- `45–47`: Wholesale & retail trade
- `49–53`: Transportation, warehousing & postal services
- `55–56`: Accommodation & food service (hospitality)
- `58–63`: Information & communication (`62` Computer programming / IT services, `63` Information service activities)
- `64–66`: Financial services, insurance & auxiliary finance
- `68`: Real estate activities
- `69–75`: Professional, scientific & technical activities (`72` R&D in NIC-2008 / Computer & related in NIC-2004!)
- `77–82`: Administrative & support services
- `84–88`: Public admin, education (`85`) & healthcare/social work (`86–88`)
- `90–99`: Arts, entertainment, recreation & other services

> **Important Nuance:** Notice code `72` and `17` differ between NIC-2004 and NIC-2008 (e.g., `L17110MH1973PLC019786` uses NIC-2004 `17110` for Textiles; `72900` in NIC-2004 is "Other computer related activities"). Label NIC descriptions as **hints**, never hard validation rejections!

---

## 2. LLP Identification Number (LLPIN)

Under the **Limited Liability Partnership Act, 2008**, every Indian LLP is issued a **7-character alphanumeric LLPIN formatted with a hyphen (8 characters including hyphen)**:

- **Canonical Pattern:** `AAA-1234`
  - `Pos 1–3` (`[0, 3)`): 3 uppercase ASCII letters (`A–Z`).
  - `Pos 4` (`[3, 4)`): Mandatory hyphen (`-`).
  - `Pos 5–8` (`[4, 8)`): 4 ASCII digits (`0–9`).
- **Critical Domain Rule:** LLPIN does **NOT** encode listing status, state/RoC, year of incorporation, or company class. Always display `"Not encoded"` / `"N/A"` with clear context—never blank dashes that look like rendering bugs.
- **Common Error — Missing Hyphen (`AAA1234`):** Detect `^[A-Z]{3}\d{4}$` specifically and report:
  `"Missing hyphen after the first 3 letters (expected AAA-1234)."`
  with a suggested fix (`AAA-1234`) and `badRanges` pointing to `[3, 4)` (or the insertion boundary).
- **OCR Hints in LLPIN Digits:** Detect `O`/`I` inside positions 5–8 (e.g., `AAA-12O4`) and suggest `0`/`1`.

---

## 3. Parsing, Dirty-Input Hygiene & Diagnostic Rules

### 3.1 Input Sanitization (Real CA Excel/PDF/Email Workflows)
Apply in deterministic order to each line split on `/\r?\n/`:
1. **Preserve original 1-based `lineNumber`** before skipping blank lines.
2. **Strip invisible Unicode & BOM:** `/[\u200B-\u200D\u2060\uFEFF]/g` (also normalize non-breaking spaces `\u00A0` to regular space so internal whitespace detection catches them).
3. **Trim outer whitespace and wrappers:** leading/trailing spaces, straight/smart quotes (`"`, `'`, `“`, `”`, `‘`, `’`), and trailing commas/semicolons (`,`, `;`).
4. **Skip blank lines** after sanitization (count `blankLinesSkipped` in batch metadata, don't pollute the results table with empty error rows).
5. **Normalize case:** convert ASCII lowercase `a–z` to uppercase `A–Z` for validation; preserve `raw` string for inspection and mark `wasNormalized` when casing or invisible characters were cleaned.
6. **Keep internal spaces** during inspection so `"L17110 MH1973PLC019786"` explicitly reports `"Contains spaces inside the identifier"` with exact `badRanges`.

### 3.2 Classification Strategy (Before Segment Validation)
- Exact match or close match to LLPIN shape (length 7–8 with hyphen at pos 4, or `^[A-Z]{3}[0-9OI]{4}$`) → validate via **LLPIN analyzer**.
- Otherwise → validate via **CIN analyzer** (checking length delta vs. 21 first; if length === 21, validate all 6 segments independently; if length !== 21, report exact delta `"N characters short"` / `"N extra characters"` plus internal whitespace / non-ASCII hints).
- If line is obviously neither (e.g., `"Total"`, header row `"CIN"`, random text), classify clearly as `entityKind: 'unknown'` with `isValid: false` and helpful hint (e.g., `"Header or unrecognized text — expected 21-character CIN or AAA-1234 LLPIN"`).

### 3.3 Duplicate Tracking
- Track occurrences of each **normalized** identifier across the batch using a `Map<string, number[]>`.
- Every row after the first occurrence sets `isDuplicate: true` and `duplicateOfLine: firstLineNumber`.
- KPI summary tracks `duplicates` count (extra repeated rows) and allows one-click filtering to inspect duplicates.

### 3.4 Exact Error Highlighting (`badRanges`)
- Every `DiagnosticError` MUST return `badRanges: readonly (readonly [start: number, end: number])[]` (0-based, end-exclusive indices into `normalized`).
- Guarantee invariant: `0 <= start <= end <= normalized.length`.
- UI slices `normalized` strictly by these indices to underline broken characters in red (`<mark>` / styled `<span>`), with zero `dangerouslySetInnerHTML`.

### 3.5 OCR / Typo Swap Hints (Never Auto-Correct Silently)
In numeric segments (`Pos 2–6` NIC, `Pos 9–12` Year, `Pos 16–21` Reg No, `LLPIN Pos 5–8`):
- `'O'` → likely digit `'0'`
- `'I'` (originally `'I'` or `'l'`) → likely digit `'1'`
- Emit a clear suggestion (e.g., `"Position 5 contains letter 'O' — did you mean digit '0'?"`). Never mark an OCR-corrupted string as valid!

---

## 4. Legal & Domain Caveats (Display in UI & Know for Interviews)

1. **Structural validity ≠ Active MCA status:** A valid CIN proves format compliance and encoded incorporation metadata only—it does NOT confirm whether the company is currently *Active*, *Strike Off*, *Dormant*, or *Under Liquidation* on MCA Master Data.
2. **CINs are mutable:** A company's CIN changes when it lists or delists (`U ↔ L`), converts class (`PTC ↔ PLC`, `OPC ↔ PTC`), or shifts its registered office across RoC jurisdictions (including automated backend updates from the Feb 2026 S.O. 4850(E) split).
3. **100% Privacy-Preserving:** All parsing occurs locally inside the user's browser—client CIN/LLPIN lists pasted by CAs or law firms never leave the device.
