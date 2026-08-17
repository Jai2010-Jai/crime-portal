import { SUSPECTS, VICTIM, type RiskLevel, type Suspect } from './case'

export type RegistryCategory = 'poi' | 'victim' | 'civilian' | 'witness'

export interface RegistryCrimeEntry {
  date: string
  charge: string
  disposition: string
  notes?: string
}

export interface RegistryRecord {
  id: string
  name: string
  aliases: string[]
  category: RegistryCategory
  occupation: string
  employer: string
  age?: number
  dob?: string
  sex?: string
  status: string
  address?: string
  phone?: string
  email?: string
  idDoc?: string
  nationality?: string
  risk?: RiskLevel
  portrait?: string
  portraitInitials?: string
  summary: string
  crimeHistory: RegistryCrimeEntry[]
  relationToCase: string
  linkedRefs: string[]
  flags: string[]
  sourcePoiId?: string
}

function poiCrimeHistory(s: Suspect): RegistryCrimeEntry[] {
  switch (s.id) {
    case 'POI-01':
      return [
        {
          date: '—',
          charge: 'No criminal convictions on file',
          disposition: 'CLEAR',
          notes: 'Press-credential subject; civil / investigative activity only.',
        },
      ]
    case 'POI-02':
      return [
        {
          date: '2025-11',
          charge: 'Workplace grievance / HR complaint (Mathsis)',
          disposition: 'CLOSED — CIVIL',
          notes: 'Non-criminal HR packet. Retained as motive-context flag only.',
        },
        {
          date: '—',
          charge: 'No criminal convictions on file',
          disposition: 'CLEAR',
        },
      ]
    case 'POI-03':
      return [
        {
          date: '—',
          charge: 'No criminal convictions on file',
          disposition: 'CLEAR',
          notes: 'Timeline witness — presence cleared for fatal window per Exhibit H.',
        },
      ]
    case 'POI-04':
      return [
        {
          date: '2024',
          charge: 'Domestic disturbance report (third-party call)',
          disposition: 'NFA — NO FURTHER ACTION',
          notes: 'Unrelated prior callout; no charges filed.',
        },
        {
          date: '—',
          charge: 'No criminal convictions on file',
          disposition: 'CLEAR',
        },
      ]
    case 'POI-05':
      return [
        {
          date: '2026-08-12',
          charge: 'Civil authorship / plagiarism suit (defendant)',
          disposition: 'PENDING — CIVIL COURT',
          notes: 'Legal notice on file. Not a criminal prosecution.',
        },
      ]
    case 'POI-06':
      return [
        {
          date: '—',
          charge: 'No criminal convictions on file',
          disposition: 'CLEAR',
        },
      ]
    case 'POI-07':
      return [
        {
          date: '2026-08',
          charge: 'Internal audit referral — Project Aegis funds',
          disposition: 'OPEN — ADMINISTRATIVE',
          notes: 'Board-level finance dispute; not a criminal charge sheet.',
        },
        {
          date: '—',
          charge: 'No criminal convictions on file',
          disposition: 'CLEAR',
        },
      ]
    default:
      return [
        {
          date: '—',
          charge: 'No criminal convictions on file',
          disposition: 'CLEAR',
        },
      ]
  }
}

function poiRelation(s: Suspect): string {
  const alibiBits = s.timeline
    .filter((t) => /alibi|claims|denies|exits|enters/i.test(t.event))
    .map((t) => `${t.time}: ${t.event}`)
    .slice(0, 3)
  const conflictBits = s.conflicts.slice(0, 3).join('; ')
  const alibi =
    alibiBits.length > 0
      ? ` Movement notes — ${alibiBits.join(' · ')}.`
      : ''
  return `${s.relationship}. Case link: ${conflictBits}.${alibi} ${s.background.slice(0, 220)}${s.background.length > 220 ? '…' : ''}`
}

function fromSuspect(s: Suspect): RegistryRecord {
  const aliases = [s.alias, s.id, s.portraitInitials].filter(
    (x): x is string => Boolean(x),
  )
  if (s.id === 'POI-02') {
    aliases.push(
      'Ramanand',
      'Ramanand Vishwakumar',
      'Ramanand Vishwakarma',
      'Vishwakumar',
      'Vishwakarma',
    )
  }
  if (s.id === 'POI-07') {
    aliases.push('Anaga', 'Anagha Director of Finance')
  }
  return {
    id: `REG-${s.id}`,
    name: s.name,
    aliases,
    category: 'poi',
    occupation: s.occupation,
    employer: s.employer,
    age: s.vitals.age,
    dob: s.vitals.dob,
    sex: s.vitals.sex,
    status: `ACTIVE POI · RISK ${s.risk.toUpperCase()}`,
    address: s.vitals.address,
    phone: s.phone,
    email: s.email,
    idDoc: s.vitals.idDoc,
    nationality: s.vitals.nationality,
    risk: s.risk,
    portrait: s.portrait,
    portraitInitials: s.portraitInitials,
    summary: s.background,
    crimeHistory: poiCrimeHistory(s),
    relationToCase: poiRelation(s),
    linkedRefs: s.evidenceLinks,
    flags: s.conflicts,
    sourcePoiId: s.id,
  }
}

const VICTIM_RECORD: RegistryRecord = {
  id: 'REG-VIC-01',
  name: VICTIM.name,
  aliases: ['Victim', 'Lead Engineer', 'Aegis lead'],
  category: 'victim',
  occupation: VICTIM.occupation,
  employer: 'Mathsis Labs',
  age: VICTIM.age,
  sex: 'Male',
  status: 'DECEASED — HOMICIDE UNDER INVESTIGATION',
  address: VICTIM.location,
  summary: VICTIM.caseNotes,
  crimeHistory: [
    {
      date: '—',
      charge: 'No criminal convictions on file',
      disposition: 'N/A — DECEDENT',
      notes: 'Subject is the named victim in DD-2026-0817.',
    },
  ],
  relationToCase:
    'Primary decedent. Reserved Conference Suite 408 at Hotel Taj MG Road after arranging an in-person meeting with former research partner Teesha Maddeena Choudary. Access logs place subject at suite 19:15; Teesha exits 19:31; unknown individual enters hotel 19:35.',
  linkedRefs: ['EV-001', 'EV-006', 'CASE DD-2026-0817'],
  flags: [
    'Central to Project Aegis',
    'Final meeting arranged with Teesha',
    'Unknown entrant after 19:35',
  ],
}

/** Guest-registry / peripheral noise — searchable but low case weight. */
const CIVILIAN_FILLERS: RegistryRecord[] = [
  {
    id: 'REG-CIV-01',
    name: 'Makarand Suryakant Girawale',
    aliases: [
      'Makarand',
      'Makarand Girawale',
      'Suryakant Girawale',
      'Guest AX-4087',
      'AX-4087',
    ],
    category: 'civilian',
    occupation: 'Hotel guest (peripheral)',
    employer: '—',
    age: 44,
    dob: '1982-06-14',
    sex: 'Male',
    status: 'CIVILIAN — NO ACTIVE FLAG',
    address: 'Aadhaar extract on peripheral packet',
    idDoc: 'Aadhaar · 8360 3653 0022',
    nationality: 'Indian',
    summary:
      'Appears in MFB identity-extract noise from Hotel Taj MG Road guest-adjacent materials. Cross-index: named as Anagha’s emergency / next-of-kin contact on a prior residential form (family friend). No recovered contact with the victim.',
    crimeHistory: [
      {
        date: '—',
        charge: 'No criminal convictions on file',
        disposition: 'CLEAR',
      },
    ],
    relationToCase:
      'Partial guest-registry noise. Personal cross-link only: listed emergency contact / next-of-kin for Anagha (POI-07) on a 2024 residential form — family friend. Not linked to Suite 408 access window or Project Aegis personnel lists.',
    linkedRefs: ['AX-4087', 'POI-07'],
    flags: ['Identity-extract noise', 'Listed contact for Anagha'],
  },
  {
    id: 'REG-CIV-02',
    name: 'Shamal Sanjay Kaware',
    aliases: [
      'Shamal',
      'Shamal Kaware',
      'Sanjay Kaware',
      'Job-seeker 522C9917212',
      'AX-7319',
    ],
    category: 'civilian',
    occupation: 'Job seeker',
    employer: 'Unemployed / registration slip',
    age: 26,
    sex: 'Female',
    status: 'CIVILIAN — CROSS-INDEX AVAILABLE',
    idDoc: 'Employment reg · 522C9917212',
    nationality: 'Indian',
    summary:
      'Employment registration slip recovered in device identity extract. Secondary field used in progressive search desk; no interpersonal link to decedent.',
    crimeHistory: [
      {
        date: '—',
        charge: 'No criminal convictions on file',
        disposition: 'CLEAR',
      },
    ],
    relationToCase:
      'Peripheral identity noise from DEVICE_ID_EXTRACT packet. Not a POI for DD-2026-0817.',
    linkedRefs: ['AX-7319'],
    flags: ['Search-desk cross-index'],
  },
  {
    id: 'REG-CIV-03',
    name: 'Kardile Prakash Kundlik',
    aliases: [
      'Kardile',
      'Prakash Kardile',
      'Kardile P.K.',
      'Prakash Kundlik',
      'AX-2214',
    ],
    category: 'civilian',
    occupation: 'Civilian — finance-track noise',
    employer: '—',
    age: 51,
    sex: 'Male',
    status: 'CIVILIAN — NO ACTIVE FLAG',
    idDoc: 'Aadhaar · 7500 6446 5345',
    nationality: 'Indian',
    summary:
      'Aadhaar extract packaged with finance-track identity noise. No recovered calls, chats, or hotel presence tied to 17 Aug window.',
    crimeHistory: [
      {
        date: '2019',
        charge: 'Cheque bounce (Sec. 138 NI Act) — district court',
        disposition: 'COMPOUNDED',
        notes: 'Settled; unrelated to Mathsis / Aegis.',
      },
    ],
    relationToCase:
      'Linked only as dossier finance-track noise. Do not treat as Aegis personnel.',
    linkedRefs: ['AX-2214'],
    flags: ['Identity-extract noise'],
  },
  {
    id: 'REG-CIV-07',
    name: 'SHRUMSHAKTI MAJUR SAHAKARI SANSTHA MARYADIT JAMKHED',
    aliases: [
      'Shrumshakti',
      'Shrumshakti Majur',
      'Shrumshakti Sahakari',
      'AAMAS5278H',
      'AX-1742',
    ],
    category: 'civilian',
    occupation: 'Labour co-operative society',
    employer: 'Registered co-op (Jamkhed)',
    status: 'ENTITY — NO ACTIVE FLAG',
    idDoc: 'PAN · AAMAS5278H',
    nationality: 'Indian',
    summary:
      'PAN extract for a labour co-operative recovered in device identity packaging. Administrative entity only — no natural-person link to the fatal window.',
    crimeHistory: [
      {
        date: '—',
        charge: 'No criminal convictions on file',
        disposition: 'CLEAR',
        notes: 'Corporate / co-op PAN packaging; not a charge sheet subject.',
      },
    ],
    relationToCase:
      'Low-relevance associate noise from DEVICE_ID_EXTRACT. No Suite 408 or Mathsis personnel overlap.',
    linkedRefs: ['AX-1742'],
    flags: ['Identity-extract noise', 'Co-op PAN'],
  },
  {
    id: 'REG-CIV-08',
    name: 'UJWAL MAJUR SAHKARI SANSTHA MARYADIT',
    aliases: [
      'Ujwal',
      'Ujwal Majur',
      'Ujwal Sahkari',
      'AAAAU1216F',
      'AX-5521',
    ],
    category: 'civilian',
    occupation: 'Labour co-operative society',
    employer: 'Registered co-op',
    status: 'ENTITY — NO ACTIVE FLAG',
    idDoc: 'PAN · AAAAU1216F',
    nationality: 'Indian',
    summary:
      'Peripheral labour-co-op PAN packet in the same identity extract batch. No operational link to Project Aegis or Hotel Taj MG Road.',
    crimeHistory: [
      {
        date: '—',
        charge: 'No criminal convictions on file',
        disposition: 'CLEAR',
      },
    ],
    relationToCase:
      'Peripheral co-op packaging only. Treat as filler identity noise, not a case actor.',
    linkedRefs: ['AX-5521'],
    flags: ['Identity-extract noise', 'Co-op PAN'],
  },
  {
    id: 'REG-CIV-04',
    name: 'Rohan Mehta',
    aliases: ['R. Mehta'],
    category: 'civilian',
    occupation: 'Civilian associate',
    employer: '—',
    age: 30,
    sex: 'Male',
    status: 'CIVILIAN — ALIBI CONTACT',
    phone: '+91-98xxx-6612',
    nationality: 'Indian',
    summary:
      'Named in Agrim Mallik CDR as long incoming call contact on 17 Aug (~19:24, 18m36s). Interview pending; not elevated to POI.',
    crimeHistory: [
      {
        date: '—',
        charge: 'No criminal convictions on file',
        disposition: 'CLEAR',
      },
    ],
    relationToCase:
      'Potential alibi corroborator for POI-04 (Agrim Mallik). Claims phone contact during evening window; hotel presence not indicated.',
    linkedRefs: ['POI-04', 'EV-004'],
    flags: ['Alibi contact — Agrim'],
  },
  {
    id: 'REG-CIV-05',
    name: 'Aryan Menon',
    aliases: ['A. Menon'],
    category: 'civilian',
    occupation: 'Civilian associate',
    employer: '—',
    age: 28,
    sex: 'Male',
    status: 'CIVILIAN — CDR CONTACT',
    nationality: 'Indian',
    summary:
      'Appears twice on Ramanand Vishwakarma 17 Aug CDR (mid-morning and evening). Social / family-circle contact; no Hotel Taj MG Road indicators.',
    crimeHistory: [
      {
        date: '—',
        charge: 'No criminal convictions on file',
        disposition: 'CLEAR',
      },
    ],
    relationToCase:
      'CDR contact for POI-02 (Ramanand Vishwakarma). May corroborate “home with family / circle” evening claims; not a suspect.',
    linkedRefs: ['POI-02', 'EV-002'],
    flags: ['CDR contact — Ramanand'],
  },
  {
    id: 'REG-CIV-06',
    name: 'Advocate R. Srinivasan',
    aliases: ['R. Srinivasan', 'Counsel Srinivasan'],
    category: 'civilian',
    occupation: 'Advocate',
    employer: 'Private practice',
    age: 58,
    sex: 'Male',
    status: 'CIVILIAN — LEGAL COUNSEL',
    nationality: 'Indian',
    summary:
      'Counsel of record for Monish Senthilkumar in the authorship civil matter. Heavy call volume with POI-05 on 17 Aug.',
    crimeHistory: [
      {
        date: '—',
        charge: 'No criminal convictions on file',
        disposition: 'CLEAR',
        notes: 'Officer of the court — counsel privilege applies to client matter.',
      },
    ],
    relationToCase:
      'Legal representative for POI-05. Contact pattern supports lecture-day counsel activity; not implicated in hotel window.',
    linkedRefs: ['POI-05', 'EV-005'],
    flags: ['Counsel — Monish civil suit'],
  },
]

export const REGISTRY_RECORDS: RegistryRecord[] = [
  ...SUSPECTS.map(fromSuspect),
  VICTIM_RECORD,
  ...CIVILIAN_FILLERS,
]

export function normalizeRegistryQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s.-]/g, ' ')
    .replace(/\s+/g, ' ')
}

export function searchRegistry(query: string): RegistryRecord[] {
  const q = normalizeRegistryQuery(query)
  if (!q) return []
  return REGISTRY_RECORDS.filter((r) => {
    const hay = normalizeRegistryQuery(
      [r.name, r.id, r.occupation, r.employer, ...r.aliases, r.sourcePoiId ?? ''].join(
        ' ',
      ),
    )
    return hay.includes(q) || q.split(' ').every((token) => hay.includes(token))
  })
}
