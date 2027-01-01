# CIN & LLPIN Validation Pipeline (Deep Dive)

**Owner**: `src/core/cin-engine/` (100% pure TypeScript — zero React, Next.js, or DOM imports)  
**Ruleset**: `2026.02-mca-so4850e`

---

## Line-by-Line Processing Flowchart

```mermaid
flowchart TD
    Raw[Raw Input Line + 1-based lineNumber] --> San[sanitizeLine]
    San --> Blank{Empty after<br/>sanitization?}
    Blank -->|Yes| Skip[Increment blankLinesSkipped<br/>Exclude from rows]
    Blank -->|No| Classify{Classify Shape}

    Classify -->|Matches AAA1234 / AAA-1234<br/>or AAA12O4| LLP[parseLlpin]
    Classify -->|Length <= 5 alpha<br/>e.g. 'CIN', 'Total'| Unk[entityKind: 'unknown'<br/>UNRECOGNIZED_IDENTIFIER]
    Classify -->|Everything else| CIN[parseCin]

    subgraph LLPFlow ["LLPIN Path (LLP Act, 2008)"]
        LLP --> HasHyphen{Hyphen at Pos 4?}
        HasHyphen -->|No: AAA1234| AutoFixLLP[isValid: false<br/>LLPIN_MISSING_HYPHEN<br/>isAutoFixable: true -> AAA-1234]
        HasHyphen -->|No: OCR digits| OcrLLP[isValid: false<br/>isAutoFixable: false<br/>OCR suggestion preview]
        HasHyphen -->|Yes: 8 chars| CheckLLP[Validate Pos 1-3 A-Z<br/>Validate Pos 5-8 0-9 + OCR hints]
    end

    subgraph CINFlow ["CIN Path (Companies Act, 2013 s. 7(3))"]
        CIN --> PreChecks[Check internal whitespace<br/>Check non-ASCII / invalid chars]
        PreChecks --> LenCheck{Length === 21?}
        LenCheck -->|No| LenErr[INVALID_LENGTH with exact delta<br/>Auto-fixable ONLY if removing<br/>internal spaces yields len 21]
        LenCheck -->|Yes| Segs[Validate all 6 segments independently:<br/>1: L/U · 2-6: NIC · 7-8: 47 RoCs<br/>9-12: 1850..currentYear · 13-15: 12 Classes<br/>16-21: 6-digit Reg No]
        Segs --> Warn[computeSemanticWarnings<br/>L+PTC/OPC · OPC&lt;2013 · OR/TG/UR]
    end

    CheckLLP --> DupCheck
    AutoFixLLP --> DupCheck
    OcrLLP --> DupCheck
    Unk --> DupCheck
    LenErr --> DupCheck
    Warn --> DupCheck

    DupCheck{Seen normalized ID<br/>earlier in batch?} -->|Yes| FlagDup[isDuplicate: true<br/>duplicateOfLine: firstLine]
    DupCheck -->|No| RecordSeen[Record in Map<string, number>]

    FlagDup --> Index[Build flat lowercase searchIndex<br/>+ clamp badRanges to 0..len]
    RecordSeen --> Index
    Index --> Out([Typed ParsedRow + BatchSummary KPIs])
```

---

## Segment Validation Rules & Error Codes

| Segment | 1-Based Pos | Slice `[s, e)` | Valid Rule | Error Code | Advisory Warning / Auto-Fix |
| --- | --- | --- | --- | --- | --- |
| Listing Status | `Pos 1` | `[0, 1)` | `L` or `U` | `INVALID_LISTING_STATUS` | `LISTED_NON_PUBLIC_CLASS` if `L` + `PTC`/`OPC` |
| NIC Industry Code | `Pos 2–6` | `[1, 6)` | 5 ASCII digits (`0–9`) | `INVALID_NIC_CODE` | OCR hints (`O→0`, `I/l→1`); NIC-2004/2008 division hint |
| State / RoC Code | `Pos 7–8` | `[6, 8)` | 47 valid MCA codes | `INVALID_STATE_ROC_CODE` | `LEGACY_STATE_CODE` for `OR→OD`, `TG→TS`, `UR→UT`; `Feb 2026 Split` tag for `DC/UW/MR/ME/WR` |
| Year of Incorporation | `Pos 9–12` | `[8, 12)` | 4 digits, `1850..currentYear` | `INVALID_INCORP_YEAR` | `OPC_PRE_2013_ACT` if `OPC` + year `< 2013`; OCR hints |
| Company Type | `Pos 13–15` | `[12, 15)` | 12 MCA class codes | `INVALID_COMPANY_TYPE` | `PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL, ULT` |
| Registration No. | `Pos 16–21` | `[15, 21)` | 6 ASCII digits (`0–9`) | `INVALID_REGISTRATION_NO` | OCR hints (`O→0`, `I/l→1`) |
| LLPIN Separator | `Pos 4` | `[3, 4)` | `-` | `LLPIN_MISSING_HYPHEN` | `isAutoFixable: true` (`AAC1234` → `AAC-1234`) |

---

## Sanitization Order (Deterministic & Idempotent)

1. Strip zero-width Unicode & BOM: `/[\u200B-\u200D\u2060\uFEFF]/g`
2. Convert non-breaking space `\u00A0` → ASCII space (so internal-space checks catch Excel copy-paste)
3. Trim outer whitespace, straight/smart quotes (`"`, `'`, `“`, `”`, `‘`, `’`), and trailing `,` / `;`
4. Capture `preUpper` (preserves lowercase `'l'` for `'l' → '1'` OCR hints!)
5. Convert ASCII `a–z` → `A–Z`
6. Set `wasNormalized` whenever any step altered the raw line
