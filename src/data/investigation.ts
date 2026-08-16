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
    objective: 'Examine the 360° surroundings of the verified location.',
  },
  transactions: {
    index: 3,
    label: 'FINANCIAL FORENSICS',
    objective: 'Review the unlocked financial forensics packet for case-relevant transfers.',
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
    objective: 'Examine the recovered suspicious call recording.',
  },
  cctv: {
    index: 9,
    label: 'CCTV RECONSTRUCTION',
    objective: 'Review unlocked CCTV segments in chronological order.',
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

export type CrisisId = 'crisis_laptop' | 'crisis_call' | 'crisis_smartwatch'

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
}

/** External evidence workstations released by crisis / stage. */
export const EXTERNAL_EVIDENCE = {
  victimLaptop: {
    id: 'victim-laptop',
    url: 'https://victim-laptop.netlify.app/',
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
    actionUrl: EXTERNAL_EVIDENCE.victimLaptop.url,
    actionLabel: 'OPEN VICTIM LAPTOP',
  },
  {
    id: 'crisis_call',
    code: 'CRISIS-02',
    title: 'NEW EVIDENCE RECOVERED',
    headline: 'MFB CRISIS UPDATE',
    body: 'Police have recovered a suspicious call recording from an unidentified source. Forensic audio desk has logged partial recovery.',
    unlocksStage: 'call',
    unlocksEvidenceTags: ['audio', 'call-recording'],
  },
  {
    id: 'crisis_smartwatch',
    code: 'CRISIS-03',
    title: "VICTIM'S SMARTWATCH RECOVERED",
    headline: 'MFB CRISIS UPDATE',
    body: "Forensic analysis of the recovered device has established the victim's final physiological activity. ESTIMATED TIME OF DEATH: 19:47:12",
    unlocksStage: 'death',
    unlocksEvidenceTags: ['smartwatch', 'tod'],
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

export const BANK_TRANSACTIONS = [
  {
    date: '04 Aug 2026',
    description: 'R&D transfer',
    amount: '₹8,40,000',
    reference: 'RD-104',
    flagged: false,
  },
  {
    date: '06 Aug 2026',
    description: 'Equipment',
    amount: '₹14,20,000',
    reference: 'RD-117',
    flagged: false,
  },
  {
    date: '08 Aug 2026',
    description: 'Project Aegis allocation',
    amount: '₹5,00,00,000',
    reference: 'AEGIS-408',
    flagged: true,
  },
  {
    date: '11 Aug 2026',
    description: 'Research expenditure',
    amount: '₹6,70,000',
    reference: 'RD-131',
    flagged: false,
  },
  {
    date: '14 Aug 2026',
    description: 'Procurement',
    amount: '₹3,20,000',
    reference: 'RD-142',
    flagged: false,
  },
] as const

export const IDENTITY_RECORDS = [
  {
    id: 'AX-1742',
    label: 'Record A',
    note: 'Civilian associate — low case relevance.',
    keyFragment: null as string | null,
  },
  {
    id: 'AX-4087',
    label: 'Record B',
    note: 'Partial match to hotel guest registry noise.',
    keyFragment: null as string | null,
  },
  {
    id: 'AX-7319',
    label: 'Record C',
    note: 'Cross-index available. Secondary field may yield a follow-up query token.',
    keyFragment: '7319',
  },
  {
    id: 'AX-2214',
    label: 'Record D',
    note: 'Linked to an existing person of interest in the case dossier (finance track).',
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
    title: 'Identity card — Record A (AX-1742)',
    kind: 'identity',
    description: 'Fictional Aadhaar-style card image for identity extraction Record A.',
    accept: 'image/*,.pdf',
    linkedId: 'AX-1742',
  },
  {
    id: 'ID-AX-4087',
    title: 'Identity card — Record B (AX-4087)',
    kind: 'identity',
    description: 'Fictional Aadhaar-style card image for Record B.',
    accept: 'image/*,.pdf',
    linkedId: 'AX-4087',
  },
  {
    id: 'ID-AX-7319',
    title: 'Identity card — Record C (AX-7319)',
    kind: 'identity',
    description: 'Fictional Aadhaar-style card image for Record C (archive token path).',
    accept: 'image/*,.pdf',
    linkedId: 'AX-7319',
  },
  {
    id: 'ID-AX-2214',
    title: 'Identity card — Record D (AX-2214)',
    kind: 'identity',
    description: 'Fictional Aadhaar-style card image for Record D (finance POI link).',
    accept: 'image/*,.pdf',
    linkedId: 'AX-2214',
  },
  {
    id: 'AUD-SUS-01',
    title: 'Suspicious call recording',
    kind: 'audio',
    description: 'Crisis-2 forensic audio (MP3/WAV). Plays on Forensics desk after call crisis.',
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
    id: 'FINAL-ARCHIVE-FILE',
    title: 'Final archive packet',
    kind: 'archive',
    description: 'Optional attachment revealed with MFB_FINAL_ARCHIVE unlock.',
    accept: 'image/*,.pdf,.zip,.enc',
  },
]

/** Keys required to open MFB_FINAL_ARCHIVE.enc */
export const FINAL_ARCHIVE_KEYS = [
  'AEGIS-408',
  '7319',
  '19:47:12',
  'AP-17',
] as const

export const SEARCH_RECORDS: SearchRecord[] = [
  {
    id: 'SR-CAFE',
    keywords: ['BRAHMINS CAFE', 'BRAHMIN CAFE', 'BRAHMINS CAFÉ'],
    requiredStage: 'location',
    advancesTo: 'bank',
    kind: 'location',
    title: 'LOCATION VERIFIED',
    classification: 'FIELD NOTE',
    status: 'CONFIRMED',
    summary:
      'The photographed site is not believed to contain the relevant evidence. Investigators should examine the surrounding 360° environment.',
    detail: [
      'Evidence 001 geolocation match confirmed.',
      'Primary site cleared for direct evidentiary yield.',
      'Directive: survey adjacent structures via Street View / 360° capture.',
      'Identify any adjacent financial or institutional nodes and query them in this terminal.',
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
      'Adjacent ICICI Bank location logged. Transaction extract attached below. Identify the Project Aegis transfer and search its reference.',
    detail: [
      'Node: ICICI BANK — proximity to verified café location.',
      'Financial forensics packet unlocked.',
      'Review all listed transfers. One reference is the unit key for the encrypted attachment.',
    ],
    payload: 'transactions',
  },
  {
    id: 'SR-AEGIS-REF',
    keywords: ['AEGIS-408', 'AEGIS 408'],
    requiredStage: 'transactions',
    advancesTo: 'encrypted',
    kind: 'encrypted_file',
    title: 'ENCRYPTED EVIDENCE ATTACHED',
    classification: 'TOP SECRET',
    status: 'LOCKED',
    summary:
      'Transaction reference AEGIS-408 maps to encrypted container AEGIS_FIN_408.enc. Enter the reference to decrypt.',
    detail: [
      'Source transaction: Project Aegis allocation — ₹5,00,00,000.',
      'Attachment: AEGIS_FIN_408.enc',
      'Decryption requires transaction reference as unit key.',
    ],
    payload: 'decrypt:AEGIS_FIN_408',
  },
  {
    id: 'SR-7319',
    keywords: ['7319', 'AX-7319'],
    requiredStage: 'identity',
    advancesTo: 'qr',
    silentUntilUnlock: true,
    kind: 'archive',
    title: 'ARCHIVED EVIDENCE FOUND',
    classification: 'RESTRICTED',
    status: 'RESTRICTED',
    summary: 'ACCESS METHOD: QR AUTHENTICATION',
    detail: [
      'Archive token 7319 validated against identity extraction Record C.',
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

/** CCTV slots — files can be unlocked from admin without code changes */
export interface CctvSlot {
  id: string
  title: string
  subject: string
  description: string
  timestamp?: string
  unlockStage: StageId
  unlockedByDefault: boolean
}

export const CCTV_SLOTS: CctvSlot[] = [
  {
    id: 'CCTV-01',
    title: 'Confrontation — Ramanand + Aditya',
    subject: 'Ramanand / Aditya',
    description:
      'Confrontation concerning friendship / Project Aegis conflict. (Footage pending upload.)',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-02',
    title: 'Monish — Facility Exit',
    subject: 'Monish',
    description: 'Monish leaving his facility after teaching. (Footage pending upload.)',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-03',
    title: 'Teesha — Hotel Entry',
    subject: 'Teesha',
    description: 'Entering the hotel. (Footage pending upload.)',
    timestamp: '—',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-04',
    title: 'Teesha — Elevator In',
    subject: 'Teesha',
    description: 'Entering elevator. (Footage pending upload.)',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-05',
    title: 'Teesha — Elevator Out',
    subject: 'Teesha',
    description: 'Exiting elevator. (Footage pending upload.)',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-06',
    title: 'Teesha — Suite 408 Entry',
    subject: 'Teesha',
    description: 'Entering Suite 408. (Footage pending upload.)',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-07',
    title: 'Teesha — Suite 408 Exit',
    subject: 'Teesha',
    description: 'Exiting Suite 408. (Footage pending upload.)',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-08',
    title: 'Anaga + Aditya — Meeting',
    subject: 'Anaga / Aditya',
    description:
      'Confrontation/meeting involving Project Aegis / ₹5 crore storyline. (Footage pending upload.)',
    timestamp: '19:15–19:31',
    unlockStage: 'cctv',
    unlockedByDefault: false,
  },
  {
    id: 'CCTV-09',
    title: 'Masked Individual — Hotel Entry',
    subject: 'Unknown',
    description:
      'Unknown / masked individual enters Riverside Hotel. OBJECTIVE: IDENTIFY THE UNKNOWN INDIVIDUAL.',
    timestamp: '19:35',
    unlockStage: 'death',
    unlockedByDefault: false,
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
      search: 'BRAHMINS CAFE',
      unlocks: 'Location verified → field survey of 360° surroundings',
    },
    {
      step: 2,
      search: 'ICICI BANK',
      unlocks: 'Transaction extract table appears in search results',
    },
    {
      step: 3,
      search: 'AEGIS-408',
      unlocks: 'Encrypted file AEGIS_FIN_408.enc (key = AEGIS-408)',
    },
    {
      step: 4,
      search: '7319',
      unlocks: 'QR / Secure Portal (from identity Record C — AX-7319)',
    },
    {
      step: 5,
      search: 'POKURI-17 / portal',
      unlocks: 'Secure evidence portal — device recovery pending crisis',
    },
    {
      step: 6,
      admin: 'Crisis 1 — Laptop recovered',
      unlocks: 'WhatsApp + call modules',
    },
    {
      step: 7,
      admin: 'Crisis 2 — Suspicious call',
      unlocks: 'Forensic audio player',
    },
    {
      step: 8,
      admin: 'Crisis 3 — Smartwatch',
      unlocks: 'TOD 19:47:12 on timeline; search 19:47:12',
    },
    {
      step: 9,
      search: 'AP-17',
      unlocks: 'Cross-reference toward Abhinandan (subtle — do not spoil early)',
    },
    {
      step: 10,
      decrypt: 'MFB_FINAL_ARCHIVE.enc',
      keys: ['AEGIS-408', '7319', '19:47:12', 'AP-17'],
      unlocks: 'CCTV archive release → case reconstruction',
    },
  ],
  finalAccusation: {
    who: 'Abhinandan Paul (POI-01)',
    when: '19:47:12',
    where: 'Riverside Hotel · Conference Suite 408',
    why: 'Stopping exposure of Project Aegis / Mathsis Labs investigation',
  },
  notes: [
    'CCTV footage files to be uploaded later — slots already exist; unlock via final archive or Admin CCTV controls.',
    'Ramanand is the intentional red herring.',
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
  // Allow loose contains match for bank / cafe (e.g. "ICICI BANK BENGALURU")
  return SEARCH_RECORDS.find((r) =>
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
  where: 'Riverside Hotel · Conference Suite 408',
  motiveKeywords: ['aegis', 'investigation', 'expose', 'journal', 'mathsis'],
} as const

export const DECRYPT_TARGETS: Record<
  string,
  {
    fileName: string
    correctKey: string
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
      'Extracted fictional identity-style records (not government IDs):',
      ...IDENTITY_RECORDS.map(
        (r) => `${r.label} — ${r.id} · ${r.note}`,
      ),
      'Analyst directive: determine which record yields the next searchable key.',
    ],
  },
  MFB_FINAL_ARCHIVE: {
    fileName: 'MFB_FINAL_ARCHIVE.enc',
    correctKey: FINAL_ARCHIVE_KEYS.join('|'),
    advancesTo: 'cctv',
    successTitle: 'FINAL FORENSIC EVIDENCE CHAIN — CCTV ARCHIVE RELEASED',
    content: [
      'Archive opened. Reconstruction chain points investigators to recovered CCTV segments.',
      'AP-17 → Project Aegis investigation → dossier cross-match → masked individual → Riverside 19:35 → physiological mark → motive chain.',
      'CCTV footage slots are now unlocked on the Forensics / CCTV desk. Review camera segments, then file your case reconstruction.',
    ],
  },
}
