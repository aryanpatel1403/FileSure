---
name: mca-cin-llpin-domain
description: Canonical Indian MCA regulatory rules for 21-character CIN (Companies Act, 2013 s. 7(3)) and 7-character alphanumeric LLPIN (LLP Act, 2008), including all 47 RoC codes, 12 company classes, NIC hints, dirty-input hygiene, OCR typo detection, and legal disclaimers. Load before editing src/core/cin-engine/, sample batches, reference modals, or domain copy.
---

# MCA CIN & LLPIN Domain Skill

> **Single Source of Truth:** Read [docs/knowledge/mca-cin-llpin-spec.md](../../../docs/knowledge/mca-cin-llpin-spec.md) for full lookup tables, NIC division hints, and legal caveats.

## 1. Non-Negotiable Validation Rules
1. **CIN Format (21 characters — Companies Act, 2013 s. 7(3)):**
   - `Pos 1` (1 letter): Listing status — `L` (Listed) or `U` (Unlisted).
   - `Pos 2–6` (5 digits): NIC Industry Code (`0–9`; support both NIC-2004 and NIC-2008; provide 2-digit NIC division hints).
   - `Pos 7–8` (2 letters): State/UT & RoC Code — must match one of the **47 valid MCA codes** (34 standard entries + 3 current/legacy pairs `OD/OR`, `TS/TG`, `UT/UR` + 2 regional RoCs `PN`, `TZ` + 5 Feb 2026 split codes `DC`, `UW`, `MR`, `ME`, `WR`).
   - `Pos 9–12` (4 digits): Year of Incorporation — `1850` through `new Date().getFullYear()` dynamically (accept injectable `referenceYear` for tests; **never** hardcode the max year).
   - `Pos 13–15` (3 letters): Company Type — must match one of the **12 MCA class codes** (`PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL, ULT`).
   - `Pos 16–21` (6 digits): Sequential RoC Registration Number (`0–9`).
2. **LLPIN Format (LLP Act, 2008):**
   - Canonical format: `AAA-1234` (3 uppercase ASCII letters + `-` + 4 digits).
   - **Never fake missing fields:** LLPIN does NOT encode listing status, state, incorporation year, or company class—always render `"Not encoded"` or `"N/A"` with subtle tooltip/explanation so users never think the UI is broken.
   - **Missing Hyphen Detection:** Specifically catch `AAA1234` and report: `"Missing hyphen after the first 3 letters (expected AAA-1234)."`
3. **Multi-Error Segment Diagnostics (Never Single Regex):**
   - Validate length first (report exact delta: e.g., `"2 characters short"` / `"1 extra character"`).
   - When length is 21 (or salvageable for segment inspection), validate **every** segment independently so all errors surface at once.
   - Emit `badRanges: readonly [start, end][]` (0-based end-exclusive indices into the normalized string) so the UI underlines the exact broken characters in red.
4. **Real CA Dirty-Input Hygiene:**
   - Strip BOM (`\uFEFF`) and zero-width Unicode (`\u200B–\u200D`).
   - Trim wrapping straight/smart quotes (`"`, `'`, `“`, `”`) and trailing commas/semicolons (`,`, `;`).
   - Handle `\r\n` (Windows/Excel) and `\n`; skip blank lines; preserve original **1-based line numbers**.
   - Normalize lowercase to uppercase before validating.
   - Detect internal whitespace (`"Contains spaces inside the identifier"`).
   - Track exact **duplicate** normalized identifiers across the batch and flag repeated occurrences.
5. **Actionable OCR / Typo Hints:**
   - Detect `O` in numeric segments (`NIC`, `Year`, `Reg No`, `LLPIN digits`) → suggest digit `0`.
   - Detect `I` (or `l` normalized to `I`) in numeric segments → suggest digit `1`.
   - Do **not** silently auto-correct the identifier to pass validation—flag it as invalid and show the suggested correction so CAs never mistakenly approve a bad filing number.

## 2. Real Public Sample Reference
- **FileSure India Private Limited:** `U62013MH2023PTC411571` (Unlisted, NIC 62 — Computer programming, Maharashtra / RoC Mumbai, 2023, Private Limited Company).
- Always include at least one Listed CIN, one FileSure CIN, one LLPIN, one missing-hyphen LLPIN, one Feb 2026 split RoC CIN, one legacy code CIN (`OR`/`TG`/`UR`), one multi-error invalid CIN, one OCR-swap CIN (`O`/`0`), and one duplicate in the 1-click sample batch.

## 3. Mandatory Legal & Domain Disclaimers
- Always state clearly in the UI footer/inspector: **Format validity confirms structural conformance and encoded incorporation metadata only—it does NOT verify whether the entity is currently Active, Strike Off, Dormant, or Under Liquidation on MCA Master Data.**
- Note that CINs are mutable upon listing/delisting (`U ↔ L`), conversion (`PTC ↔ PLC`), or inter-RoC registered office shift (including automated remapping under S.O. 4850(E)).
