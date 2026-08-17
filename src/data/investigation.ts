/**
 * Progressive investigation flow for DIGITAL DOOMSDAY.
 * Evidence unlocks sequentially — later keywords return ACCESS DENIED until prior stages clear.
 */

export type StageId =
  | 'location'
  | 'bank'
  | 'transactions'
  | 'encrypted'
  | 'identity'
  | 'qr'
  | 'device'
  | 'call'
  | 'cctv'
  | 'timeline'
  | 'death'
  | 'masked'
  | 'final'

export const STAGE_ORDER: StageId[] = [
  'location',
  'bank',
  'transactions',
  'encrypted',
  'identity',
  'qr',
  'device',
  'call',
  'cctv',
  'timeline',
  'death',
  'masked',
  'final',
]

export const STAGE_META: Record<
  StageId,
  { index: number; label: string; objective: string }
> = {
  location: {
    index: 1,
    label: 'GEOLOCATION',
    objective: 'IDENTIFY THE LOCATION SHOWN IN EVIDENCE 001.',
  },
  bank: {
    index: 2,
    label: 'FIELD SURVEY',
    objective:
      'Survey adjacent commercial nodes in the 360° capture — note any financial institutions nearby.',
  },
  transactions: {
    index: 3,
    label: 'FINANCIAL FORENSICS',
    objective:
      'Decode the corrupted ICICI extract. Recovered reference is the unit key for MFB_FINAL_ARCHIVE.enc — that archive releases CCTV.',
  },
  encrypted: {
    index: 4,
    label: 'CRYPTO ANALYSIS',
    objective: 'Unlock the encrypted financial evidence file.',
  },
  identity: {
    index: 5,
    label: 'IDENTITY EXTRACTION',
    objective: 'Determine which extracted identity record advances the case.',
  },
  qr: {
    index: 6,
    label: 'QR AUTHENTICATION',
    objective: 'Authenticate against the restricted archive via QR access.',
  },
  device: {
    index: 7,
    label: 'DEVICE RECOVERY',
    objective: 'Analyse the recovered victim laptop communications.',
  },
  call: {
    index: 8,
    label: 'FORENSIC AUDIO',
    objective:
      'Examine the recovered suspicious call recording (partial / corrupted extract).',
  },
  cctv: {
    index: 9,
    label: 'CCTV RECONSTRUCTION',
    objective:
      'Review unlocked CCTV segments. On Monish — Facility Exit (CCTV-02), inspect native file metadata (Creator Tool); a recoverable token opens DEVICE_ID_EXTRACT.enc for identity extraction.',
  },
  timeline: {
    index: 10,
    label: 'TIMELINE BOARD',
    objective: 'Place recovered evidence on the investigation timeline.',
  },
  death: {
    index: 11,
    label: 'PHYSIOLOGICAL WINDOW',
    objective: 'Integrate estimated time of death into the reconstruction.',
  },
  masked: {
    index: 12,
    label: 'UNKNOWN INDIVIDUAL',
    objective: 'IDENTIFY THE UNKNOWN INDIVIDUAL who entered at 19:35.',
  },
  final: {
    index: 13,
    label: 'CASE RECONSTRUCTION',
    objective: 'Unlock the final archive and file the case reconstruction.',
  },
}

export type CrisisId =
  | 'crisis_laptop'
  | 'crisis_call'
  | 'crisis_smartwatch'
  | 'crisis_aditya_call'

export const KNOWN_CRISIS_IDS: CrisisId[] = [
  'crisis_laptop',
  'crisis_call',
  'crisis_smartwatch',
  'crisis_aditya_call',
]

export interface CrisisDefinition {
  id: CrisisId
  code: string
  title: string
  headline: string
  body: string
  unlocksStage: StageId
  unlocksEvidenceTags: string[]
  /** Optional deep-link shown on the crisis overlay + unlocked modules */
  actionUrl?: string
  actionLabel?: string
  /** Optional second CTA (e.g. Crisis 2 → Search Terminal as well as Forensics) */
  secondaryActionUrl?: string
  secondaryActionLabel?: string
}

/** External evidence workstations released by crisis / stage. */
export const EXTERNAL_EVIDENCE = {
  victimLaptop: {
    id: 'victim-laptop',
    url: 'https://victim-reclaptop.netlify.app/',
    label: 'Open victim laptop',
    crisisId: 'crisis_laptop' as CrisisId,
  },
} as const

export const CRISIS_DEFS: CrisisDefinition[] = [
  {
    id: 'crisis_laptop',
    code: 'CRISIS-01',
    title: 'VICTIM DEVICE RECOVERED',
    headline: 'MFB CRISIS UPDATE',
    body: "Investigators have recovered Aditya Pokuri's laptop. A forensic extraction has been completed. Open the victim laptop workstation to interrogate WhatsApp and call history.",
    unlocksStage: 'device',
    unlocksEvidenceTags: ['whatsapp', 'cdr', 'device', 'laptop'],
    // No live actionUrl — portal href only after ADITYA_JOURNAL decrypt (VictimLaptopPortalControl).
    actionLabel: 'OPEN VICTIM LAPTOP',
  },
  {
    id: 'crisis_call',
    code: 'CRISIS-02',
    title: 'NEW EVIDENCE RECOVERED',
    headline: 'MFB CRISIS UPDATE',
    body: 'Police have recovered a suspicious call recording from an unidentified source. Forensic audio desk reports a heavily corrupted / partial recovery — clear speech is not immediately available. Open Forensics / CCTV Desk or Search Terminal — the Morse audio (AUD-SUS-01) and sender identity form appear together on both desks. Decode the Morse payload, then enter the recovered caller name.',
    unlocksStage: 'call',
    unlocksEvidenceTags: ['audio', 'call-recording'],
    actionUrl: '/forensics',
    actionLabel: 'OPEN FORENSICS · SENDER IDENTITY',
    secondaryActionUrl: '/search',
    secondaryActionLabel: 'OPEN SEARCH TERMINAL · SENDER IDENTITY',
  },
  {
    id: 'crisis_smartwatch',
    code: 'CRISIS-03',
    title: "VICTIM'S SMARTWATCH RECOVERED",
    headline: 'MFB CRISIS UPDATE',
    body: "Forensic analysis of the recovered device has established the victim's final physiological activity. ESTIMATED TIME OF DEATH: 19:47:12. Log the marker on Search Terminal / timeline.",
    unlocksStage: 'death',
    unlocksEvidenceTags: ['smartwatch', 'tod'],
    actionUrl: '/search',
    actionLabel: 'OPEN SEARCH TERMINAL',
  },
  {
    id: 'crisis_aditya_call',
    code: 'CRISIS-04',
    title: 'PARTIAL CALL TRANSCRIPT RECOVERED',
    headline: 'MFB CRISIS UPDATE',
    body: "A secondary channel extract has recovered a partial call involving the victim. Only one audio track is recoverable — the second party's track is missing or corrupted. Review the forensic transcript on the Crisis Feed and Forensics / Communications desks.",
    unlocksStage: 'masked',
    unlocksEvidenceTags: ['call-transcript', 'aditya-call', 'audio'],
    actionUrl: '/forensics',
    actionLabel: 'OPEN FORENSIC TRANSCRIPT',
  },
]

export type SearchResultKind =
  | 'location'
  | 'bank'
  | 'transactions'
  | 'encrypted_file'
  | 'identity'
  | 'archive'
  | 'reference'
  | 'audio'
  | 'cctv'
  | 'final'
  | 'generic'

export interface SearchRecord {
  id: string
  /** Normalized keywords that match this record */
  keywords: string[]
  /** Minimum team stage required to view the result */
  requiredStage: StageId
  /** Stage the team advances to after a successful search (optional) */
  advancesTo?: StageId
  /** If true, querying before unlock returns "no records" instead of ACCESS DENIED */
  silentUntilUnlock?: boolean
  /** If set, this record is also searchable after the named crisis fires */
  alsoUnlockCrisis?: CrisisId
  kind: SearchResultKind
  title: string
  classification: string
  status: string
  summary: string
  detail: string[]
  /** Optional structured payload rendered by the search UI */
  payload?: string
}

/**
 * ICICI extract shown to participants.
 * Flagged / corrupted rows hide plaintext behind Base64 — decode to recover
 * the final-archive unit key. No further search queries are required after bank.
 *
 * Decode cheat-sheet (admin only):
 *   UHJvamVjdCBBZWdpcyBhbGxvY2F0aW9u → Project Aegis allocation
 *   QUVHSVMtNDA4                     → AEGIS-408  (final archive key)
 */
export const BANK_TRANSACTIONS = [
  {
    date: '04 Aug 2026',
    description: 'R&D transfer',
    amount: '₹8,40,000',
    reference: 'RD-104',
    flagged: false,
    corrupted: false,
  },
  {
    date: '06 Aug 2026',
    description: 'Equipment',
    amount: '₹14,20,000',
    reference: 'RD-117',
    flagged: false,
    corrupted: false,
  },
  {
    date: '08 Aug 2026',
    description: 'UHJvamVjdCBBZWdpcyBhbGxvY2F0aW9u',
    amount: '₹5,00,00,000',
    reference: 'QUVHSVMtNDA4',
    flagged: true,
    corrupted: true,
  },
  {
    date: '11 Aug 2026',
    description: 'Research expenditure',
    amount: '₹6,70,000',
    reference: 'RD-131',
    flagged: false,
    corrupted: false,
  },
  {
    date: '14 Aug 2026',
    description: 'Procurement',
    amount: '₹3,20,000',
    reference: 'RD-142',
    flagged: false,
    corrupted: false,
  },
] as const

export const IDENTITY_RECORDS = [
  {
    id: 'AX-1742',
    label: 'Record A',
    displayName: 'SHRUMSHAKTI MAJUR SAHAKARI SANSTHA MARYADIT JAMKHED',
    docType: 'PAN',
    note: 'Co-op PAN AAMAS5278H — low case relevance; labour co-op packaging noise.',
    imageSrc: '/identity/pan-shrumshakti.png',
    keyFragment: null as string | null,
  },
  {
    id: 'AX-4087',
    label: 'Record B',
    displayName: 'Makarand Suryakant Girawale',
    docType: 'Aadhaar',
    note: 'Aadhaar 8360 3653 0022 — partial guest-registry noise; cross-index lists subject as emergency / next-of-kin contact for Anagha (family friend).',
    imageSrc: '/identity/aadhaar-makarand.png',
    keyFragment: null as string | null,
  },
  {
    id: 'AX-7319',
    label: 'Record C',
    displayName: 'Shamal Sanjay Kaware',
    docType: 'Job-seeker',
    note: 'Employment reg 522C9917212 — cross-index available; secondary field may yield a follow-up query token.',
    imageSrc: '/identity/jobseeker-shamal.png',
    keyFragment: '7319',
  },
  {
    id: 'AX-2214',
    label: 'Record D',
    displayName: 'Kardile Prakash Kundlik',
    docType: 'Aadhaar',
    note: 'Aadhaar 7500 6446 5345 — linked to dossier finance-track noise.',
    imageSrc: '/identity/aadhaar-kardile.png',
    keyFragment: null as string | null,
  },
  {
    id: 'AX-5521',
    label: 'Record E',
    displayName: 'UJWAL MAJUR SAHKARI SANSTHA MARYADIT',
    docType: 'PAN',
    note: 'Co-op PAN AAAAU1216F — peripheral labour-co-op packaging.',
    imageSrc: '/identity/pan-ujwal.png',
    keyFragment: null as string | null,
  },
] as const

export type EvidenceMediaKind =
  | 'identity'
  | 'audio'
  | 'image'
  | 'document'
  | 'archive'

export interface EvidenceMediaSlot {
  id: string
  title: string
  kind: EvidenceMediaKind
  description: string
  accept: string
  /** Optional link to identity record / evidence id */
  linkedId?: string
}

/** Admin-uploadable case media (non-CCTV). */
export const EVIDENCE_MEDIA_SLOTS: EvidenceMediaSlot[] = [
  {
    id: 'ID-AX-1742',
    title:
      'Identity — Record A · SHRUMSHAKTI MAJUR SAHAKARI SANSTHA MARYADIT JAMKHED (PAN)',
    kind: 'identity',
    description:
      'PAN AAMAS5278H (Shrumshakti co-op). Default: /identity/pan-shrumshakti.png — admin upload overrides.',
    accept: 'image/*,.pdf',
    linkedId: 'AX-1742',
  },
  {
    id: 'ID-AX-4087',
    title: 'Identity — Record B · Makarand Suryakant Girawale (Aadhaar)',
    kind: 'identity',
    description:
      'Aadhaar 8360 3653 0022 (Makarand). Default: /identity/aadhaar-makarand.png — admin upload overrides.',
    accept: 'image/*,.pdf',
    linkedId: 'AX-4087',
  },
  {
    id: 'ID-AX-7319',
    title: 'Identity — Record C · Shamal Sanjay Kaware (Job-seeker)',
    kind: 'identity',
    description:
      'Reg 522C9917212 (Shamal). Archive token path AX-7319 / 7319. Default: /identity/jobseeker-shamal.png.',
    accept: 'image/*,.pdf',
    linkedId: 'AX-7319',
  },
  {
    id: 'ID-AX-2214',
    title: 'Identity — Record D · Kardile Prakash Kundlik (Aadhaar)',
    kind: 'identity',
    description:
      'Aadhaar 7500 6446 5345 (Kardile). Default: /identity/aadhaar-kardile.png — admin upload overrides.',
    accept: 'image/*,.pdf',
    linkedId: 'AX-2214',
  },
  {
    id: 'ID-AX-5521',
    title:
      'Identity — Record E · UJWAL MAJUR SAHKARI SANSTHA MARYADIT (PAN)',
    kind: 'identity',
    description:
      'PAN AAAAU1216F (Ujwal co-op). Default: /identity/pan-ujwal.png — admin upload overrides.',
    accept: 'image/*,.pdf',
    linkedId: 'AX-5521',
  },
  {
    id: 'AUD-SUS-01',
    title: 'Suspicious call recording',
    kind: 'audio',
    description:
      'Crisis-2 forensic audio. Default: /audio/AUD-SUS-01-partial.wav (corrupted Morse extract) — admin upload overrides. Plays on Forensics desk after call crisis.',
    accept: 'audio/*,.mp3,.wav,.m4a',
  },
  {
    id: 'EV-PHOTO-001',
    title: 'Evidence 001 — location photograph',
    kind: 'image',
    description: 'Physical dossier location photo used for the opening geolocation objective.',
    accept: 'image/*',
  },
  {
    id: 'QR-POKURI-17',
    title: 'QR authentication asset',
    kind: 'image',
    description: 'Optional QR graphic / scan target image for the secure portal stage.',
    accept: 'image/*',
  },
  {
    id: 'WA-EXPORT',
    title: 'WhatsApp / chat export',
    kind: 'document',
    description: 'Optional chat export image/PDF/ZIP shown after laptop crisis.',
    accept: 'image/*,.pdf,.zip,.txt',
  },
  {
    id: 'CDR-EXPORT',
    title: 'Call log / CDR export',
    kind: 'document',
    description: 'Optional call-history export for the laptop extract module.',
    accept: 'image/*,.pdf,.csv,.txt',
  },
  {
    id: 'AEGIS-ENC-FILE',
    title: 'Encrypted financial container visual',
    kind: 'archive',
    description: 'Optional .enc/.png visual for AEGIS_FIN_408 packaging.',
    accept: 'image/*,.enc,.bin,.zip',
  },
  {
    id: 'DEVICE-ID-EXTRACT-FILE',
    title: 'Device identity extract container',
    kind: 'archive',
    description:
      'Optional visual for DEVICE_ID_EXTRACT.enc (opened with CCTV-02 metadata token).',
    accept: 'image/*,.enc,.bin,.zip',
  },
  {
    id: 'FINAL-ARCHIVE-FILE',
    title: 'Final archive packet',
    kind: 'archive',
    description: 'Optional attachment revealed with MFB_FINAL_ARCHIVE unlock.',
    accept: 'image/*,.pdf,.zip,.enc',
  },
]

/**
 * Keys required to open MFB_FINAL_ARCHIVE.enc.
 * Recovered by Base64-decoding the corrupted ICICI reference (QUVHSVMtNDA4).
 * Opening the archive unlocks the CCTV desk — no post-bank searches required.
 */
export const FINAL_ARCHIVE_KEYS = ['AEGIS-408'] as const

/**
 * Accepted keys for DEVICE_ID_EXTRACT.enc.
 * CCTV-02.mp4 embeds this as an ASCII binary string in native Creator Tool /
 * file metadata (not a portal metadata table); decrypt expects decoded plaintext.
 * Canonical form: Aditya Pokuri 17 — also accept Pokhari spelling and POKURI-17.
 */
export const IDENTITY_EXTRACT_KEYS = [
  'Aditya Pokuri 17',
  'Aditya Pokhari 17',
  'POKURI-17',
  'POKHARI-17',
  'POKURI 17',
  'POKHARI 17',
] as const

/**
 * Crisis 2 Morse caller identity (AUD-SUS-01).
 * Persists as decryptedFiles: MORSE_CALLER + discoveredKeys name.
 * Ramanand is the intentional red herring — do not treat as the killer.
 */
export const MORSE_CALLER_FILE_ID = 'MORSE_CALLER'
export const MORSE_CALLER_NAME = 'Ramanand Vishwakarma'
export const MORSE_CALLER_ACCEPTED = [
  'Ramanand Vishwakarma',
  'RAMANAND VISHWAKARMA',
  'ramanand vishwakarma',
  'Ramanand  Vishwakarma',
  'Ramanand Vishwakumar',
  'Ramanand Vishwakarma',
] as const

export function normalizeMorseCallerName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toUpperCase()
}

/** ASCII binary encoding of "Aditya Pokuri 17" in CCTV-02.mp4 Creator Tool metadata. */
export const CCTV02_ENCODED_SUBJECT_REF =
  '01000001011001000110100101110100011110010110000100100000010100000110111101101011011101010111001001101001001000000011000100110111'

/**
 * 12-digit primary extract gate (Makarand Record B). Accept spaced / dashed forms.
 * Never label this as an Aadhaar number in participant UI.
 */
export const AADHAAR_GATE_KEYS = [
  '836036530022',
  '8360 3653 0022',
  '8360-3653-0022',
] as const

/** Civilian Registry record that must be queried before AADHAAR_GATE accepts. */
export const AADHAAR_GATE_REGISTRY_ID = 'REG-CIV-01'

/** Shown when the correct 12-digit key is entered before the registry hit. */
export const AADHAAR_GATE_REGISTRY_REQUIRED_MSG =
  'CROSS-REFERENCE INCOMPLETE — verify the extract subject in the civilian registry before validating this key.'

/**
 * Post–AADHAAR_GATE device journal puzzle.
 * Players see Base64 → decode → enter plaintext into ADITYA_JOURNAL.enc.
 * Buffer.from('ADITYAJOURNA').toString('base64') === 'QURJVFlBSk9VUk5B'
 */
export const ADITYA_JOURNAL_FILE_ID = 'ADITYA_JOURNAL'
export const ADITYA_JOURNAL_ENC_NAME = 'ADITYA_JOURNAL.enc'
export const ADITYA_JOURNAL_PLAIN = 'ADITYAJOURNA'
/** Exact Base64 of ADITYAJOURNA — display as corrupted / encoded field. */
export const ADITYA_JOURNAL_B64 = 'QURJVFlBSk9VUk5B'
export const ADITYA_JOURNAL_KEYS = [
  'ADITYAJOURNA',
  'adityajourna',
  'AdityaJourna',
  'AdityaJOURNA',
  'ADITYA JOURNA',
] as const

/**
 * Victim laptop workstation URL.
 * Never put this in an `<a href>` until `isVictimLaptopUnlocked(team)` —
 * i.e. after successful ADITYA_JOURNAL.enc decrypt (key ADITYAJOURNA).
 */
export const VICTIM_LAPTOP_PORTAL_URL =
  EXTERNAL_EVIDENCE.victimLaptop.url.replace(/\/$/, '')

/** True once ADITYA_JOURNAL.enc has been decrypted (persisted in decryptedFiles). */
export function isVictimLaptopUnlocked(team: {
  decryptedFiles: string[]
}): boolean {
  return team.decryptedFiles.includes(ADITYA_JOURNAL_FILE_ID)
}

/** Legacy portals still treated as the victim laptop workstation. */
const LEGACY_VICTIM_LAPTOP_PORTAL_URLS = [
  'https://victim-laptop.netlify.app',
  'https://aegisqwerty.netlify.app',
] as const

/** True if a URL points at the victim laptop portal (trailing slash optional). */
export function isVictimLaptopPortalUrl(url: string | undefined | null): boolean {
  if (!url) return false
  const normalized = url.replace(/\/$/, '')
  return (
    normalized === VICTIM_LAPTOP_PORTAL_URL ||
    normalized === EXTERNAL_EVIDENCE.victimLaptop.url.replace(/\/$/, '') ||
    LEGACY_VICTIM_LAPTOP_PORTAL_URLS.includes(
      normalized as (typeof LEGACY_VICTIM_LAPTOP_PORTAL_URLS)[number],
    )
  )
}

export const SEARCH_RECORDS: SearchRecord[] = [
  {
    id: 'SR-CAFE',
    keywords: ['THE BRAHMINS KHANAVALI'],
    requiredStage: 'location',
    advancesTo: 'bank',
    kind: 'location',
    title: 'LOCATION VERIFIED',
    classification: 'FIELD NOTE',
    status: 'CONFIRMED',
    summary:
      'The photographed site is not believed to contain the relevant evidence. Survey adjacent commercial nodes in the 360° surroundings — note any financial institutions.',
    detail: [
      'Evidence 001 geolocation match confirmed.',
      'Primary site cleared for direct evidentiary yield.',
      'Directive: survey adjacent commercial nodes via Street View / 360° capture.',
      'Note any banks or financial institutions in proximity and query them in this terminal.',
    ],
  },
  {
    id: 'SR-BANK',
    keywords: [
      'ICICI BANK',
      'ICICI',
      'ICICI BANK BRANCH',
      'I C I C I BANK',
    ],
    requiredStage: 'bank',
    advancesTo: 'transactions',
    kind: 'bank',
    title: 'FINANCIAL NODE IDENTIFIED — ICICI BANK',
    classification: 'RESTRICTED',
    status: 'INGESTED',
    summary:
      'Adjacent ICICI Bank location logged. Transaction extract attached below — several fields are corrupted and stored as Base64. Decode the recoverable payload; that reference is the unit key for MFB_FINAL_ARCHIVE.enc (releases CCTV). No further terminal searches are required.',
    detail: [
      'Node: ICICI BANK — proximity to verified café location.',
      'Financial forensics packet unlocked.',
      'CORRUPTION FLAG: one material transfer has Base64-masked description + reference.',
      'Directive: decode corrupted fields → enter recovered reference into FINAL ARCHIVE decrypt. Do not run additional search queries.',
    ],
    payload: 'transactions',
  },
  {
    id: 'SR-AEGIS-REF',
    keywords: ['AEGIS-408', 'AEGIS 408'],
    requiredStage: 'encrypted',
    advancesTo: 'encrypted',
    silentUntilUnlock: true,
    kind: 'encrypted_file',
    title: 'ENCRYPTED EVIDENCE ATTACHED',
    classification: 'TOP SECRET',
    status: 'LOCKED',
    summary:
      'Legacy container path retired. Use MFB_FINAL_ARCHIVE.enc with the recovered bank reference.',
    detail: [
      'Post-ICICI progression no longer uses intermediate search queries.',
      'Recovered transaction reference opens MFB_FINAL_ARCHIVE.enc directly.',
    ],
    payload: 'decrypt:AEGIS_FIN_408',
  },
  {
    id: 'SR-7319',
    keywords: ['7319', 'AX-7319'],
    /** Also requires AADHAAR_GATE in decryptedFiles (see runSearch). */
    requiredStage: 'identity',
    advancesTo: 'qr',
    silentUntilUnlock: true,
    kind: 'archive',
    title: 'ARCHIVED EVIDENCE FOUND',
    classification: 'RESTRICTED',
    status: 'RESTRICTED',
    summary: 'ACCESS METHOD: QR AUTHENTICATION',
    detail: [
      'Archive token 7319 validated against identity extraction Record C — Shamal Sanjay Kaware (Job-seeker).',
      'Physical dossier / evidence packet contains QR authentication material.',
      'Scan QR to open MFB Secure Evidence Portal — Case POKURI-17.',
    ],
    payload: 'qr',
  },
  {
    id: 'SR-TOD',
    keywords: ['19:47:12', '194712', '19 47 12'],
    requiredStage: 'death',
    alsoUnlockCrisis: 'crisis_smartwatch',
    kind: 'reference',
    title: 'PHYSIOLOGICAL MARKER — FATAL INCIDENT',
    classification: 'CRITICAL',
    status: 'VERIFIED',
    summary:
      'Smartwatch-derived estimated time of death. Add 19:47:12 — FATAL INCIDENT to the timeline board.',
    detail: [
      'ESTIMATED TIME OF DEATH: 19:47:12',
      'Compare against CCTV, hotel movements, statements, and call logs.',
      'Eliminate POIs whose alibis cover 19:35–19:47.',
    ],
  },
  {
    id: 'SR-AP17',
    keywords: ['AP-17', 'AP17', 'AP 17'],
    requiredStage: 'masked',
    kind: 'reference',
    title: 'CROSS-REFERENCE TOKEN — AP-17',
    classification: 'CONFIDENTIAL',
    status: 'PARTIAL',
    summary:
      'Recurring forensic reference AP-17 appears across Aegis investigation materials. Cross-check against physical suspect dossiers. Do not assume identity without corroboration.',
    detail: [
      'Token AP-17 located in Project Aegis investigation side-channel.',
      'Also referenced in archived evidence metadata and call-desk notes.',
      'Compare against POI dossier identifiers and press credentials.',
      'Motive vector: exposure pressure on Mathsis Labs / Project Aegis.',
    ],
  },
  {
    id: 'SR-POKURI17',
    keywords: ['POKURI-17', 'POKURI 17'],
    requiredStage: 'qr',
    silentUntilUnlock: true,
    kind: 'archive',
    title: 'MFB SECURE EVIDENCE PORTAL',
    classification: 'RESTRICTED',
    status: 'ACCESS GRANTED',
    summary: 'CASE: POKURI-17 — DIGITAL DEVICE EVIDENCE · STATUS: RECOVERY PENDING',
    detail: [
      'Secure portal session opened for Case POKURI-17.',
      'Digital device evidence queue standing by for crisis desk release.',
      'Await further crisis updates from MFB command.',
    ],
    payload: 'portal',
  },
]

/** CCTV slots — admin-uploaded media overrides local /public/cctv files when present */
export interface CctvSlot {
  id: string
  title: string
  subject: string
  description: string
  timestamp?: string
  unlockStage: StageId
  unlockedByDefault: boolean
  /** Local archive clip under /public/cctv (admin upload overrides) */
  placeholderSrc: string
}

export const CCTV_SLOTS: CctvSlot[] = [
  {
    id: 'CCTV-01',
    title: 'Confrontation — Ramanand + Aditya',
    subject: 'Ramanand / Aditya',
    description:
      'Confrontation concerning friendship / Project Aegis conflict.',
    unlockStage: 'cctv',
    unlockedByDefault: false,
    placeholderSrc: '/cctv/CCTV-01.mp4',
  },
  {
    id: 'CCTV-02',
    title: 'Monish — Facility Exit',
    subject: 'Monish',
    description: 'Monish leaving his facility after teaching.',
    unlockStage: 'cctv',
    unlockedByDefault: false,
    placeholderSrc: '/cctv/CCTV-02.mp4',
  },
  {
    id: 'CCTV-03',
    title: 'Teesha — Hotel Entry',
    subject: 'Teesha (Former research partner)',
    description:
      'Teesha Maddeena Choudary (Former research partner) entering Hotel Taj MG Road.',
    timestamp: '—',
    unlockStage: 'cctv',
    unlockedByDefault: false,
    placeholderSrc: '/cctv/CCTV-03.mp4',
  },
  {
    id: 'CCTV-04',
    title: 'Teesha — Elevator In',
    subject: 'Teesha (Former research partner)',
    description: 'Teesha (Former research partner) entering elevator.',
    unlockStage: 'cctv',
    unlockedByDefault: false,
    placeholderSrc: '/cctv/CCTV-04.mp4',
  },
  {
    id: 'CCTV-06',
    title: 'Teesha — Suite 408 Entry',
    subject: 'Teesha (Former research partner)',
    description: 'Teesha (Former research partner) entering Suite 408.',
    unlockStage: 'cctv',
    unlockedByDefault: false,
    placeholderSrc: '/cctv/CCTV-06.mp4',
  },
  {
    id: 'CCTV-07',
    title: 'Teesha — Suite 408 Exit',
    subject: 'Teesha (Former research partner)',
    description: 'Teesha (Former research partner) exiting Suite 408.',
    unlockStage: 'cctv',
    unlockedByDefault: false,
    placeholderSrc: '/cctv/CCTV-07.mp4',
  },
  {
    id: 'CCTV-08',
    title: 'Anagha + Aditya — Confrontation',
    subject: 'Anagha (Director of Finance) / Aditya',
    description:
      'In-person confrontation — Anagha (Director of Finance) with Aditya concerning Project Aegis / funding.',
    unlockStage: 'cctv',
    unlockedByDefault: false,
    placeholderSrc: '/cctv/CCTV-08.mp4',
  },
]

export interface ModularEvidence {
  id: string
  title: string
  type: string
  description: string
  keywords: string[]
  unlockStage: StageId
  requiredKey?: string
  visible: boolean
  searchable: boolean
  locked: boolean
  crisisId?: CrisisId | null
  content: string
  fileName?: string
  createdAt: string
}

/** Admin-only answer key — never surface this on participant UI. */
export const ADMIN_ANSWER_KEY = {
  flow: [
    {
      step: 1,
      search: 'THE BRAHMINS KHANAVALI',
      unlocks:
        'Location verified → survey adjacent commercial nodes / financial institutions',
    },
    {
      step: 2,
      search: 'ICICI BANK',
      unlocks:
        'Corrupted transaction extract (Base64-masked description + reference)',
    },
    {
      step: 3,
      decode: 'QUVHSVMtNDA4 (Base64) → AEGIS-408',
      unlocks:
        'Also decode UHJvamVjdCBBZWdpcyBhbGxvY2F0aW9u → Project Aegis allocation',
    },
    {
      step: 4,
      decrypt: 'MFB_FINAL_ARCHIVE.enc',
      keys: ['AEGIS-408'],
      unlocks: 'CCTV archive release on Forensics desk',
    },
    {
      step: 5,
      source:
        'CCTV-02 (Monish — Facility Exit) · native file Creator Tool / metadata (not a portal metadata table)',
      note: 'Binary token lives in CCTV-02.mp4 Creator Tool metadata — decode binary → plaintext before decrypt. Do not paste binary into the decrypt box. Portal no longer shows a Comment metadata table.',
      binaryInMetadata: CCTV02_ENCODED_SUBJECT_REF,
      key: 'Aditya Pokuri 17',
      acceptAlso: ['Aditya Pokhari 17', 'POKURI-17', 'POKHARI-17'],
      decrypt: 'DEVICE_ID_EXTRACT.enc',
      unlocks:
        'Identity / Aadhaar-style extraction (IDENTITY_RECORDS + ID-AX-* cards) → Civilian Registry cross-check required before 12-digit gate',
    },
    {
      step: 6,
      location: 'Civilian Registry (/registry)',
      subject: 'Makarand Suryakant Girawale (Record B)',
      search: 'Makarand (or full name / REG-CIV-01)',
      unlocks:
        'Persists registryHits: ["REG-CIV-01"] on team state — prerequisite for accepting the 12-digit extract key',
    },
    {
      step: 7,
      gate: 'AADHAAR_GATE',
      location:
        'Search Terminal (primary) · Forensics near identity cards — same post-gate panel on both',
      subject: 'Makarand Suryakant Girawale (Record B)',
      key: '836036530022',
      acceptAlso: ['8360 3653 0022', '8360-3653-0022'],
      requires: 'registryHits includes REG-CIV-01 (Makarand looked up in Civilian Registry)',
      note: '12-digit key — treat as digits only; placeholder must stay generic (do not label as Aadhaar). Reject correct digits until registry hit.',
      unlocks:
        'Marks AADHAAR_GATE + discovered key → advanceTo(qr). Surfaces post-gate panel: locked victim laptop teaser, Base64-encoded journal field, ADITYA_JOURNAL.enc decrypt. Live laptop portal href stays sealed until journal decrypt. Record C archive token (AX-7319 / 7319) becomes searchable for QR path. Morse / caller identity are NOT on this panel — they wait for Crisis 2.',
    },
    {
      step: 8,
      location:
        'Search Terminal / Forensics · post–AADHAAR_GATE device recovery panel',
      display: ADITYA_JOURNAL_B64,
      decode: `${ADITYA_JOURNAL_B64} (Base64) → ${ADITYA_JOURNAL_PLAIN}`,
      decrypt: ADITYA_JOURNAL_ENC_NAME,
      key: ADITYA_JOURNAL_PLAIN,
      acceptAlso: ['adityajourna', 'AdityaJourna', 'ADITYA JOURNA'],
      laptopPortal: VICTIM_LAPTOP_PORTAL_URL,
      note: 'Players see Base64 → decode offline → enter plaintext into journal decrypt. Do not put ADITYAJOURNA in placeholders. Laptop portal unlocks only after journal decrypt succeeds. No Morse audio on this panel.',
      unlocks:
        'Marks ADITYA_JOURNAL in decryptedFiles → enables live victim laptop portal href (+ where-to-find hint). Soft nudge to review recovered laptop chat logs + continue query desk (7319 / QR).',
    },
    {
      step: 9,
      crisis: 'crisis_call (Crisis 2)',
      evidence: 'AUD-SUS-01',
      location:
        'Forensics · FORENSIC AUDIO · Search Terminal · CRISIS AUDIO (audio + caller field same card) · Crisis overlay → /forensics + /search',
      decode: 'Morse decode of corrupted call fragment',
      field: 'MORSE CALL · SENDER IDENTITY',
      key: 'Ramanand Vishwakarma',
      acceptAlso: [
        'RAMANAND VISHWAKARMA',
        'ramanand vishwakarma',
        'Ramanand Vishwakumar',
        'Ramanand Vishwakarma',
      ],
      note: 'Crisis 2 only. Audio + caller textbox mount together on Forensics and Search Terminal when crisis_call fires (hasCrisis checks crisisHistory ∪ activeCrises). Not on PostAadhaarUnlock. Placeholder must stay generic (Enter recovered caller identity). Do not spoil the name.',
      unlocks:
        'Marks MORSE_CALLER + SUSPECT_STATEMENTS in decryptedFiles (+ discoveredKeys "Ramanand Vishwakarma"). Releases full MFB — SUSPECT STATEMENTS dossier viewer on Forensics / Search Terminal / Communications (+ /evidence/MFB_SUSPECT_STATEMENTS.md). Ramanand is the intentional red herring, not the killer.',
    },
    {
      step: 10,
      crisis: 'crisis_aditya_call (Crisis 4 · final)',
      evidence: 'AUD-CALL-02',
      location:
        'Crisis overlay → Crisis Feed + Forensics / Communications · forensic call transcript panel',
      note: 'Fire after teams have killer theory / after suspect-statements path. Only Aditya\'s track recoverable; second-party audio missing. Participant transcript must not use publish/post/journalist framing — vague exposure pressure only. Naming Abhinandan once in Aditya\'s warning line is intentional.',
      connects: [
        'Statements: Abhinandan investigating Mathsis / Aegis',
        'Monish: Aditya feared exposure of Aegis if Abhinandan went public',
        'Transcript: Aditya threatens Abhinandan over releasing Aegis material → motive for Aditya\'s death',
      ],
      unlocks:
        'Narrative crisis only — no stage gate. Surfaces partial call transcript (Aditya Pokuri ↔ unidentified second party). Players should connect Abhinandan\'s Aegis probe to motive.',
    },
    {
      step: 11,
      admin: 'LAST TRANSMISSION (Overview / Crisis finale)',
      note: 'After Crisis 4. Sets endgamePhase=last_transmission. All units see fullscreen SYSTEM ALERT → Decrypt/Analyze → corrupted Aditya message (suite 408 / “slf defe” / “ab p”). Same overlay has ENTER ENDGAME (or Admin ENDGAME). After Crisis 4 ACK (before LT), units see nudge: Awaiting LAST TRANSMISSION recovery from command. Case Report accusations stay PENDING.',
    },
    {
      step: 12,
      admin: 'ENDGAME (Overview / Crisis finale — or ENTER ENDGAME on LT overlay)',
      note: 'Sets endgamePhase=containment. All units enter FINAL AUTHORIZATION with KILLER / TIME / WHERE / MOTIVE. Canon: Abhinandan Paul (or POI-01) · 19:47:12 · Suite 408 · motive keywords aegis/investigat/expos/journal/mathsis. Correct → thank you cinematic → black screen. Admin shows DOOMSDAY PROTOCOL COMPLETE when sequence finishes (or Force complete).',
    },
  ],
  finalAccusation: {
    who: 'Abhinandan Paul (POI-01)',
    when: '19:47:12',
    where: 'Hotel Taj MG Road · Conference Suite 408',
    why: 'Stopping exposure of Project Aegis / Mathsis Labs investigation',
  },
  notes: [
    'Post-ICICI: Base64 decode → MFB_FINAL_ARCHIVE → CCTV. Then CCTV-02 Creator Tool / native file metadata (binary → decode → Aditya Pokuri 17) → DEVICE_ID_EXTRACT → identity cards → Civilian Registry (Makarand) → 12-digit gate → ADITYA_JOURNAL Base64/enc + laptop portal (locked until journal decrypt) → journal decrypt unlocks laptop → search 7319 / AX-7319 for QR.',
    `After AADHAAR_GATE: show Base64 field ${ADITYA_JOURNAL_B64} → decode to ${ADITYA_JOURNAL_PLAIN}, decrypt ${ADITYA_JOURNAL_ENC_NAME}. Keep victim laptop portal LOCKED (no live href) until ADITYA_JOURNAL decrypt; then enable ${VICTIM_LAPTOP_PORTAL_URL}. No Morse audio on the Aadhaar panel.`,
    'Crisis 2 (crisis_call / AUD-SUS-01): ONLY then show Morse audio + caller identity textbox on Forensics FORENSIC AUDIO and Search Terminal CRISIS AUDIO (same card). Default audio /audio/AUD-SUS-01-partial.wav; admin upload to AUD-SUS-01 overrides. Crisis overlay deep-links both desks.',
    'After Crisis 2 Morse decode → enter Ramanand Vishwakarma in the caller identity field next to AUD-SUS-01 (Forensics + Search Terminal only). Persists MORSE_CALLER + SUSPECT_STATEMENTS + name. Unlocks full MFB — SUSPECT STATEMENTS dossier. Ramanand is the intentional red herring.',
    'Correct caller → unlocks suspect statements dossier (7 POIs + investigator note). Anagha = Director of Finance (funding / ₹5 crore). Teesha = former research partner (Hotel Taj MG Road / true purpose warning). Communications desk opens for the dossier even if Crisis 1 laptop modules are not yet live.',
    'Crisis 4 (crisis_aditya_call / AUD-CALL-02): final crisis after statements / killer theory. Partial call transcript — Aditya only. Connects Abhinandan\'s Aegis investigation to motive. Do not use publish/post in participant transcript copy.',
    'Finale: Admin → LAST TRANSMISSION (global overlay) → Decrypt/Analyze → corrupted message (slf defe / ab p) → ENTER ENDGAME (or Admin ENDGAME) → containment KILLER/TIME/WHERE/MOTIVE → thank you → blackout → DOOMSDAY PROTOCOL COMPLETE. After Crisis 4 ACK, nudge awaits LT. resetAllInvestigation clears endgame phases + local LT flags.',
    'CCTV-02 binary token is in the real MP4 Creator Tool / file metadata — not in a portal metadata table. Decrypt accepts decoded plaintext / Pokhari / POKURI-17 variants — not the binary digits.',
    'Searching the binary string or "Aditya Pokuri 17" in Search Terminal returns no hit (token is for decrypt only).',
    'CCTV-01..04, 06..08 use real recordings under /public/cctv. Admin upload still overrides any slot. CCTV-05 / CCTV-09 removed from product.',
    'Roles: Anagha = Director of Finance (₹5 crore / Aegis money trail). Teesha Maddeena Choudary = former research partner (hotel path CCTV-03, 04, 06, 07).',
    'CCTV-03, 04, 06, 07: Teesha hotel path (former research partner on hotel cameras). CCTV-08: Anagha (Director of Finance) + Aditya confrontation — not Teesha.',
    'Ramanand Vishwakarma is the intentional red herring.',
    'Success UX: after each unlock, nudge WHERE to look next (Forensics, Search Terminal, Civilian Registry, Communications, Crisis Feed) without spoiling keys.',
    'Do not put these answers in participant placeholders, tips, or search hints.',
  ],
} as const

export function normalizeQuery(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
}

export function stageIndex(stage: StageId): number {
  return STAGE_ORDER.indexOf(stage)
}

export function hasReachedStage(current: StageId, required: StageId): boolean {
  return stageIndex(current) >= stageIndex(required)
}

export function maxStage(a: StageId, b: StageId): StageId {
  return stageIndex(a) >= stageIndex(b) ? a : b
}

export function findSearchRecord(query: string): SearchRecord | undefined {
  const q = normalizeQuery(query)
  const exact = SEARCH_RECORDS.find((r) =>
    r.keywords.some((k) => normalizeQuery(k) === q),
  )
  if (exact) return exact
  // Loose contains match for bank only (e.g. "ICICI BANK BENGALURU").
  // Cafe requires exact phrase match; do not substring-match POKURI/AP tokens
  // inside unrelated queries like "Aditya Pokuri 17".
  return SEARCH_RECORDS.find(
    (r) =>
      r.id === 'SR-BANK' &&
      r.keywords.some((k) => {
        const nk = normalizeQuery(k)
        return nk.length >= 4 && (q.includes(nk) || nk.includes(q))
      }),
  )
}

/** Correct final accusation — Abhinandan, without spoiling in UI copy */
export const FINAL_ANSWER = {
  killerId: 'POI-01',
  killerName: 'Abhinandan Paul',
  when: '19:47:12',
  where: 'Hotel Taj MG Road · Conference Suite 408',
  motiveKeywords: ['aegis', 'investigation', 'expose', 'journal', 'mathsis'],
} as const

export const DECRYPT_TARGETS: Record<
  string,
  {
    fileName: string
    correctKey: string
    /** Alternate accepted keys (normalized match); optional */
    acceptedKeys?: readonly string[]
    advancesTo?: StageId
    successTitle: string
    content: string[]
  }
> = {
  AEGIS_FIN_408: {
    fileName: 'AEGIS_FIN_408.enc',
    correctKey: 'AEGIS-408',
    advancesTo: 'identity',
    successTitle: 'MFB IDENTITY EXTRACTION',
    content: [
      'Container decrypted with transaction reference AEGIS-408.',
      'Extracted investigation ID-document packets (fictional case packaging — not live government IDs):',
      ...IDENTITY_RECORDS.map(
        (r) =>
          `${r.label} — ${r.displayName} · ${r.docType} (${r.id}) · ${r.note}`,
      ),
      'Analyst directive: open identity packets, cross-reference subjects in the Civilian Registry, then validate the primary 12-digit extract key on Search Terminal / Forensics (not via Search query).',
    ],
  },
  DEVICE_ID_EXTRACT: {
    fileName: 'DEVICE_ID_EXTRACT.enc',
    correctKey: 'Aditya Pokuri 17',
    acceptedKeys: IDENTITY_EXTRACT_KEYS,
    advancesTo: 'identity',
    successTitle: 'MFB IDENTITY EXTRACTION — ID DOCUMENT PACKETS',
    content: [
      'Device identity container opened with CCTV-02 metadata subject-ref.',
      'Extracted investigation ID-document packets (Aadhaar / PAN / registration-style extracts — fictional case packaging):',
      ...IDENTITY_RECORDS.map(
        (r) =>
          `${r.label} — ${r.displayName} · ${r.docType} (${r.id}) · ${r.note}`,
      ),
      'Analyst directive: open identity packets on Forensics / Search Terminal, cross-reference subjects in the Civilian Registry, then validate the primary 12-digit extract key on Search Terminal.',
    ],
  },
  /** Post-identity 12-digit gate (Makarand Aadhaar digits — never label as Aadhaar in UI). */
  AADHAAR_GATE: {
    fileName: 'AADHAAR_GATE',
    correctKey: '836036530022',
    acceptedKeys: AADHAAR_GATE_KEYS,
    advancesTo: 'qr',
    successTitle: 'PRIMARY EXTRACT KEY ACCEPTED',
    content: [
      '12-digit extract key validated against the identity packet.',
      'Device recovery panel open on Search Terminal and Forensics / CCTV Desk — encoded journal field, journal decrypt, and partial audio extract. Victim laptop portal remains locked until the journal container opens.',
      'Secondary archive / extract token fields remain actionable on the query desk.',
    ],
  },
  ADITYA_JOURNAL: {
    fileName: ADITYA_JOURNAL_ENC_NAME,
    correctKey: ADITYA_JOURNAL_PLAIN,
    acceptedKeys: ADITYA_JOURNAL_KEYS,
    successTitle: 'DEVICE JOURNAL EXTRACT OPEN',
    content: [
      'Encrypted device journal opened with recovered decode key.',
      'Victim laptop portal session is now unlocked — review chat logs on the recovered device workstation. Continue identity follow-ups on the Search Terminal query desk.',
    ],
  },
  MFB_FINAL_ARCHIVE: {
    fileName: 'MFB_FINAL_ARCHIVE.enc',
    correctKey: FINAL_ARCHIVE_KEYS.join('|'),
    advancesTo: 'cctv',
    successTitle: 'FINAL FORENSIC EVIDENCE CHAIN — CCTV ARCHIVE RELEASED',
    content: [
      'Archive opened with recovered ICICI transaction reference.',
      'Corrupted Base64 bank fields decoded → unit key accepted.',
      'CCTV footage slots are now unlocked on the Forensics / CCTV desk. Review camera segments — inspect CCTV-02 metadata for a recoverable subject-ref, then open DEVICE_ID_EXTRACT.enc.',
    ],
  },
}
