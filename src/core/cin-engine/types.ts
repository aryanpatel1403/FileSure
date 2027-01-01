export type BadRange = readonly [start: number, end: number];

export type ValidationErrorCode =
  | 'EMPTY_AFTER_SANITIZE'
  | 'INVALID_LENGTH'
  | 'INTERNAL_WHITESPACE'
  | 'NON_ASCII_OR_INVALID_CHAR'
  | 'INVALID_LISTING_STATUS'
  | 'INVALID_NIC_CODE'
  | 'INVALID_STATE_ROC_CODE'
  | 'INVALID_INCORP_YEAR'
  | 'INVALID_COMPANY_TYPE'
  | 'INVALID_REGISTRATION_NO'
  | 'LLPIN_MISSING_HYPHEN'
  | 'LLPIN_INVALID_FORMAT'
  | 'UNRECOGNIZED_IDENTIFIER';

export interface DiagnosticError {
  readonly code: ValidationErrorCode;
  readonly segment: string;
  readonly positions: string;
  readonly message: string;
  readonly hint?: string;
  readonly badRanges: readonly BadRange[];
}

export type ValidationWarningCode =
  | 'LISTED_NON_PUBLIC_CLASS'
  | 'OPC_PRE_2013_ACT'
  | 'LEGACY_STATE_CODE';

export interface ValidationWarning {
  readonly code: ValidationWarningCode;
  readonly segment: string;
  readonly message: string;
}

export interface SuggestedFix {
  readonly fixedValue: string;
  readonly reason: string;
}

export type RocCategory =
  | 'standard'
  | 'current'
  | 'legacy'
  | 'regional'
  | 'feb-2026-split';

export interface RocCodeInfo {
  readonly code: string;
  readonly state: string;
  readonly rocOffice: string;
  readonly category: RocCategory;
  readonly note?: string;
}

export interface CompanyTypeInfo {
  readonly code: string;
  readonly label: string;
  readonly ownership: string;
  readonly description: string;
}

export interface NicDivisionInfo {
  readonly division: string;
  readonly label: string;
  readonly note?: string;
}

export interface CinSegmentMeta {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly positions: string;
  readonly length: number;
  readonly sliceStart: number;
  readonly sliceEnd: number;
  readonly example: string;
  readonly rule: string;
  readonly detail: string;
}

export interface CinDecodedFields {
  readonly listingStatus: 'L' | 'U';
  readonly listingLabel: 'Listed' | 'Unlisted';
  readonly nicCode: string;
  readonly nicDivisionHint: string;
  readonly stateCode: string;
  readonly stateName: string;
  readonly rocOffice: string;
  readonly rocCategory: RocCategory;
  readonly isLegacyCode: boolean;
  readonly isFeb2026Split: boolean;
  readonly yearOfIncorporation: number;
  readonly companyTypeCode: string;
  readonly companyTypeLabel: string;
  readonly companyOwnership: string;
  readonly registrationNumber: string;
}

export interface PartialCinDecodedFields {
  readonly listingStatus?: 'L' | 'U';
  readonly listingLabel?: 'Listed' | 'Unlisted';
  readonly nicCode?: string;
  readonly nicDivisionHint?: string;
  readonly stateCode?: string;
  readonly stateName?: string;
  readonly rocOffice?: string;
  readonly rocCategory?: RocCategory;
  readonly isLegacyCode?: boolean;
  readonly isFeb2026Split?: boolean;
  readonly yearOfIncorporation?: number;
  readonly companyTypeCode?: string;
  readonly companyTypeLabel?: string;
  readonly companyOwnership?: string;
  readonly registrationNumber?: string;
}

export interface LlpinDecodedFields {
  readonly prefixLetters: string;
  readonly serialDigits: string;
}

interface ParsedRowBase {
  readonly lineNumber: number;
  readonly raw: string;
  readonly normalized: string;
  readonly wasNormalized: boolean;
  readonly isDuplicate: boolean;
  readonly duplicateOfLine?: number;
  readonly suggestedFix?: SuggestedFix;
  readonly isAutoFixable: boolean;
  readonly errors: readonly DiagnosticError[];
  readonly warnings: readonly ValidationWarning[];
  readonly searchIndex: string;
}

export interface ParsedCinValidRow extends ParsedRowBase {
  readonly entityKind: 'cin';
  readonly isValid: true;
  readonly decoded: CinDecodedFields;
  readonly errors: readonly [];
}

export interface ParsedCinInvalidRow extends ParsedRowBase {
  readonly entityKind: 'cin';
  readonly isValid: false;
  readonly decoded?: PartialCinDecodedFields;
}

export interface ParsedLlpinValidRow extends ParsedRowBase {
  readonly entityKind: 'llpin';
  readonly isValid: true;
  readonly decoded: LlpinDecodedFields;
  readonly errors: readonly [];
}

export interface ParsedLlpinInvalidRow extends ParsedRowBase {
  readonly entityKind: 'llpin';
  readonly isValid: false;
  readonly decoded?: Partial<LlpinDecodedFields>;
}

export interface ParsedUnknownRow extends ParsedRowBase {
  readonly entityKind: 'unknown';
  readonly isValid: false;
}

export type ParsedRow =
  | ParsedCinValidRow
  | ParsedCinInvalidRow
  | ParsedLlpinValidRow
  | ParsedLlpinInvalidRow
  | ParsedUnknownRow;

export interface BatchSummary {
  readonly total: number;
  readonly valid: number;
  readonly invalid: number;
  readonly companies: number;
  readonly llps: number;
  readonly unknown: number;
  readonly listed: number;
  readonly unlisted: number;
  readonly duplicates: number;
  readonly withWarnings: number;
  readonly autoFixable: number;
  readonly blankLinesSkipped: number;
  readonly feb2026SplitCount: number;
  readonly legacyCodeCount: number;
  readonly parseMs: number;
}

export interface BatchParseResult {
  readonly rulesetVersion: string;
  readonly rows: readonly ParsedRow[];
  readonly summary: BatchSummary;
}

export interface ParseOptions {
  readonly referenceYear?: number;
}

export interface SanitizedLine {
  readonly raw: string;
  readonly normalized: string;
  readonly preUpper: string;
  readonly wasNormalized: boolean;
  readonly removedInvisible: boolean;
  readonly trimmedWrappers: boolean;
  readonly lowercasedInput: boolean;
}
