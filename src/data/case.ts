export const CASE = {
  id: 'DD-2026-0817',
  codename: 'DIGITAL DOOMSDAY',
  division: 'Meta Forensics Bureau — Digital Evidence Division',
  portal: 'Secure Investigation Portal',
  classification: 'CLASSIFIED — RESTRICTED ACCESS',
  status: 'ACTIVE',
  opened: '2026-08-18T08:00:00+05:30',
  jurisdiction: 'MFB Internal · Digital Forensics',
  lead: 'Insp. Hridayan Phukhan & Insp. Jai Abhinav',
  clearance: 'BETA',
  truthScore: 41,
  evidenceRecovered: 14,
  unitName: 'Blackbox',
  unitId: 'MFB-16',
  incidentDate: '17 August 2026',
  incidentSite: 'Hotel Taj MG Road · Conference Suite 408',
  project: 'Project Aegis — Mathsis Labs',
} as const

export const VICTIM = {
  name: 'Aditya Pokuri',
  age: 28,
  occupation: 'Lead Engineer, Mathsis Labs',
  affiliation: 'Project Aegis · Mathsis Labs',
  discovered: '2026-08-17 · evening · Hotel Taj MG Road',
  location: 'Conference Suite 408 · Hotel Taj MG Road',
  cause: 'Pending — homicide under active investigation',
  lastSeen: '2026-08-17 · 19:15 IST · Suite 408 access',
  caseNotes:
    'Victim was central to Mathsis Labs’ classified Project Aegis. On 17 Aug 2026 he reserved Conference Suite 408 at Hotel Taj MG Road after arranging an in-person meeting with former research partner Teesha Maddeena Choudary. Hotel access logs place him at the suite at 19:15. Teesha exited at 19:31. An unknown individual entered the hotel at 19:35. Cause and perpetrator under MFB review.',
} as const

export type EvidenceType =
  | 'cctv'
  | 'photo'
  | 'email'
  | 'chat'
  | 'call'
  | 'audio'
  | 'fingerprint'
  | 'gps'
  | 'archive'

export interface EvidenceItem {
  id: string
  title: string
  type: EvidenceType
  filename: string
  collected: string
  source: string
  custody: string
  classification: string
  summary: string
  unlocked: boolean
  encrypted?: boolean
  keyStatus?: 'awaiting' | 'none'
  tags: string[]
  detail: string[]
}

export const EVIDENCE: EvidenceItem[] = [
  {
    id: 'EV-001',
    title: 'Hotel Taj MG Road Access Log',
    type: 'archive',
    filename: 'EXHIBIT_H_SUITE_408_ACCESS.csv',
    collected: '2026-08-18T09:10:00+05:30',
    source: 'Hotel Taj MG Road Security',
    custody: 'COC-DD-01',
    classification: 'RESTRICTED',
    summary:
      '19:15 Suite 408 accessed on Aditya Pokuri reservation. Teesha enters 19:15, exits 19:31. Unknown individual enters hotel 19:35.',
    unlocked: true,
    tags: ['hotel', 'access', 'timeline'],
    detail: [
      '19:15 — Conference Suite 408 accessed using Aditya Pokuri’s active reservation.',
      '19:15 — Teesha Maddeena Choudary enters Suite 408 (Hotel CCTV).',
      '19:31 — Teesha exits Suite 408.',
      '19:32 — Lift camera captures former research partner leaving Level 4.',
      '19:33 — Main lobby CCTV records Teesha exiting the hotel.',
      '19:35 — Unknown individual enters the hotel.',
      'Investigator note: CCTV confirms Teesha had already left before the fatal incident.',
    ],
  },
  {
    id: 'EV-002',
    title: 'WA — Ramanand Vishwakarma',
    type: 'chat',
    filename: 'WA_RAMANAND_VISHWAKARMA.txt',
    collected: '2026-08-18T10:05:00+05:30',
    source: 'Device extract — Ramanand',
    custody: 'COC-DD-02',
    classification: 'CONFIDENTIAL',
    summary:
      'Heated July exchange over Project Aegis selection. Ends with “I hope one day you lose everything you stole from me.” Contact blocked.',
    unlocked: true,
    tags: ['whatsapp', 'poi', 'motive'],
    detail: [
      '14 Jul — Congrats on Aegis; claims he was told “unavailable” though nobody called.',
      'Escalates: “Don’t lie to me… You knew.”',
      'Threat-adjacent: “I hope one day you lose everything you stole from me.”',
      'Aditya blocks contact after “bye bro.”',
    ],
  },
  {
    id: 'EV-003',
    title: 'WA — Anagha (Director of Finance)',
    type: 'chat',
    filename: 'WA_ANAGHA_FINANCE.txt',
    collected: '2026-08-18T10:22:00+05:30',
    source: 'Device extract — Director of Finance',
    custody: 'COC-DD-03',
    classification: 'CONFIDENTIAL',
    summary:
      'Dispute over ₹5,00,00,000 R&D transfer to Project Aegis. Board report threatened. Deleted message on 12 Aug.',
    unlocked: true,
    tags: ['whatsapp', 'finance', 'aegis'],
    detail: [
      '08 Aug — Unauthorized ₹5 crore transfer challenged.',
      'Aditya: “The project takes priority.” Anagha: “Company policy takes priority.”',
      'Threat of Board report unless documentation by Monday.',
      '12 Aug follow-up after executive board meeting; one message deleted.',
    ],
  },
  {
    id: 'EV-004',
    title: 'WA — Agrim Mallik',
    type: 'chat',
    filename: 'WA_AGRIM_MALLIK.txt',
    collected: '2026-08-18T10:40:00+05:30',
    source: 'Device extract — Agrim',
    custody: 'COC-DD-04',
    classification: 'CONFIDENTIAL',
    summary:
      'Confrontation over affair with Agrim’s girlfriend. “If I see you again, we’re settling this face to face.”',
    unlocked: true,
    tags: ['whatsapp', 'personal', 'threat'],
    detail: [
      '08 Aug — Agrim confronts Aditya after seeing messages with his girlfriend.',
      'Aditya: “It wasn’t supposed to happen.”',
      '11 Aug — “If I see you again, we’re settling this face to face.”',
      'Final: “Stay away from her.”',
    ],
  },
  {
    id: 'EV-005',
    title: 'WA — Monish Senthilkumar',
    type: 'chat',
    filename: 'WA_MONISH_SENTHILKUMAR.txt',
    collected: '2026-08-18T11:00:00+05:30',
    source: 'Device extract — Monish',
    custody: 'COC-DD-05',
    classification: 'CONFIDENTIAL',
    summary:
      'Authorship / plagiarism dispute. Legal notice served 12 Aug. “This isn’t over.”',
    unlocked: true,
    tags: ['whatsapp', 'academic', 'lawsuit'],
    detail: [
      '29 Jul — Aditya accuses Monish of publishing his research without credit.',
      'Legal action confirmed by Aditya.',
      '12 Aug — Monish acknowledges legal notice: “This isn’t over.”',
    ],
  },
  {
    id: 'EV-006',
    title: 'WA — Teesha (meeting arrange)',
    type: 'chat',
    filename: 'WA_TEESHA_MEETING.txt',
    collected: '2026-08-18T11:20:00+05:30',
    source: 'Victim device extract',
    custody: 'COC-DD-06',
    classification: 'RESTRICTED',
    summary:
      'Teesha requests in-person talk about Project Aegis. Sets Hotel Taj MG Road Suite 408 at 7:15 PM.',
    unlocked: true,
    tags: ['whatsapp', 'meeting', 'critical'],
    detail: [
      '09 Aug — Teesha: “We need to talk… Project Aegis.”',
      'Refuses text: “Not over text. We need to meet in person.”',
      'Location: Hotel Taj MG Road, Conference Suite 408, 7:15 PM.',
      'Teesha: “I genuinely hope you listen this time.”',
    ],
  },
  {
    id: 'EV-007',
    title: 'WA — Neel Nikhil (friend thread)',
    type: 'chat',
    filename: 'WA_NEEL_NIKHIL.txt',
    collected: '2026-08-18T11:35:00+05:30',
    source: 'Victim device extract',
    custody: 'COC-DD-07',
    classification: 'INTERNAL',
    summary:
      'Casual friend chat. References “top secret” work. No hostility. Supportive tone 12 Aug.',
    unlocked: true,
    tags: ['whatsapp', 'friend'],
    detail: [
      'Banter about classified Project Aegis (“bro thinks he’s batman”).',
      'Aditya declines gaming due to work stress.',
      '12 Aug — Neel Nikhil: “good luck with whatever’s stressing you out.”',
    ],
  },
  {
    id: 'EV-008',
    title: 'Call Detail — Night of 17 Aug',
    type: 'call',
    filename: 'CDR_POI_17AUG2026.csv',
    collected: '2026-08-18T12:00:00+05:30',
    source: 'Carrier + device extracts',
    custody: 'COC-DD-08',
    classification: 'RESTRICTED',
    summary:
      'Aggregated 17 Aug call histories for Ramanand, Anagha, Agrim, Monish. Multiple contacts with/about victim.',
    unlocked: true,
    tags: ['cdr', 'timeline'],
    detail: [
      'Ramanand — morning call with Aditya (01:12); evening family/friend traffic.',
      'Anagha — Aditya calls 10:17 / 10:54; dinner reservation 18:34; Olive Garden trail.',
      'Agrim — two attempts to Aditya 16:11 / 16:13; long evening call with Rohan Mehta.',
      'Monish — counsel calls; missed from Aditya 11:58; outbound no-answer 13:02.',
    ],
  },
  {
    id: 'EV-009',
    title: 'Browser History — POI devices',
    type: 'archive',
    filename: 'CHROME_HISTORY_17AUG.zip',
    collected: '2026-08-18T12:30:00+05:30',
    source: 'Forensic browser carve',
    custody: 'COC-DD-09',
    classification: 'CONFIDENTIAL',
    summary:
      '17 Aug Chrome histories: job appeals, Companies Act research, cheating recovery queries, plagiarism defence, late “Aditya Pokuri” / “Mathsis Labs” searches.',
    unlocked: true,
    tags: ['browser', 'intent'],
    detail: [
      'Ramanand searches promotion appeals + “Mathsis Labs news” / “Aditya Pokuri” after 21:00.',
      'Anagha researches unauthorized fund transfers and board reporting.',
      'Agrim researches deleted WhatsApp recovery and emotional cheating.',
      'Monish researches plagiarism / copyright litigation all day.',
    ],
  },
  {
    id: 'EV-ENC-01',
    title: 'Encrypted — Project Aegis Brief',
    type: 'archive',
    filename: 'AEGIS_BRIEF_CORE.7z.gpg',
    collected: '2026-08-18T14:00:00+05:30',
    source: 'Mathsis Labs legal hold',
    custody: 'COC-DD-10',
    classification: 'TOP SECRET',
    summary:
      'Classified Project Aegis materials recovered from Mathsis secure share. Container locked pending unit key.',
    unlocked: false,
    encrypted: true,
    keyStatus: 'awaiting',
    tags: ['aegis', 'encrypted', 'locked'],
    detail: [
      'May contain ethical / technical scope of Project Aegis.',
      'Linked to Abhinandan’s confidential investigation and finance dispute.',
      'Decryption key reserved for authorized field units.',
    ],
  },
]

export type RiskLevel = 'elevated' | 'moderate' | 'low' | 'unknown'

export interface SuspectVitals {
  age: number
  sex: string
  height: string
  weight: string
  shoeSize: string
  eyeColor: string
  hair: string
  bloodType: string
  handedness: string
  distinguishingMarks: string
  address: string
  dob: string
  nationality: string
  idDoc: string
}

export interface Suspect {
  id: string
  name: string
  alias?: string
  portrait: string
  portraitInitials: string
  occupation: string
  employer: string
  relationship: string
  vitals: SuspectVitals
  background: string
  statement: string
  statementTaken: string
  conflicts: string[]
  risk: RiskLevel
  phone: string
  email: string
  unlockedSections: ('timeline' | 'phone' | 'evidence' | 'deep')[]
  timeline: { time: string; event: string }[]
  phoneRecords: {
    time: string
    dir: 'in' | 'out' | 'missed'
    number: string
    dur: string
  }[]
  evidenceLinks: string[]
}

export const SUSPECTS: Suspect[] = [
  {
    id: 'POI-01',
    name: 'Abhinandan Paul',
    alias: 'The Journalist',
    portrait: '/portraits/poi-abhinandan-paul.png',
    portraitInitials: 'AP',
    occupation: 'Investigative Journalist',
    employer: 'Independent',
    relationship: 'Investigating Mathsis Labs / Project Aegis',
    vitals: {
      age: 34,
      sex: 'Male',
      height: '176 cm',
      weight: '72 kg',
      shoeSize: 'UK 8 / EU 42',
      eyeColor: 'Brown',
      hair: 'Black, short',
      bloodType: 'O+',
      handedness: 'Right',
      distinguishingMarks: 'Press credential abrasion on neck strap line',
      address: 'Freelance residence — Bengaluru metro',
      dob: '1992-03-11',
      nationality: 'Indian',
      idDoc: 'Aadhaar · ****-****-4410',
    },
    background:
      'Independent investigative journalist known for exposing corporate corruption and financial fraud. Spent several months on a confidential probe into Mathsis Labs after anonymous tips about Project Aegis. Forensic exam of his phone recovered no direct conversations, calls, or correspondence with Aditya Pokuri. Investigator note: absence of communication is not proof of no contact — movement reconstruction is harder than for other POIs.',
    statement:
      '“I had received information suggesting Mathsis Labs was developing technology that raised serious ethical concerns. I knew of Aditya through my investigation. There was no direct communication. My investigation was focused on corporate accountability, not any individual. I had no involvement in the death of Aditya Pokuri.”',
    statementTaken:
      '2026-08-18 · MFB Statement · Insp. Hridayan Phukhan & Insp. Jai Abhinav',
    conflicts: [
      'Active investigation into Project Aegis',
      'Extensive Mathsis research on devices',
      'No digital trail with victim — reconstruction difficult',
      'Denies Hotel Taj MG Road presence 17 Aug',
    ],
    risk: 'moderate',
    phone: '+91-98xxx-3102',
    email: 'a.paul.reports@proton.example',
    unlockedSections: ['timeline', 'phone', 'evidence'],
    timeline: [
      { time: 'Day', event: 'Continues Mathsis / Aegis research' },
      { time: 'Eve', event: 'Denies Hotel Taj MG Road presence' },
      { time: '—', event: 'No recovered direct contact with victim' },
    ],
    phoneRecords: [
      { time: '—', dir: 'out', number: 'No Aditya Pokuri records', dur: '—' },
    ],
    evidenceLinks: ['EV-ENC-01', 'EV-009'],
  },
  {
    id: 'POI-02',
    name: 'Ramanand Vishwakarma',
    alias: 'Former Best Friend',
    portrait: '/portraits/poi-ramanand-vishwakarma.png',
    portraitInitials: 'RV',
    occupation: 'AI Research Engineer',
    employer: 'Seeking — post Mathsis contention',
    relationship: 'Former best friend · ~6 years',
    vitals: {
      age: 27,
      sex: 'Male',
      height: '180 cm',
      weight: '78 kg',
      shoeSize: 'UK 9 / EU 43',
      eyeColor: 'Dark brown',
      hair: 'Black, medium',
      bloodType: 'B+',
      handedness: 'Right',
      distinguishingMarks: 'None recorded',
      address: 'Family residence — Bengaluru',
      dob: '1998-09-04',
      nationality: 'Indian',
      idDoc: 'Aadhaar · ****-****-8821',
    },
    background:
      'Close friend of Aditya for nearly six years until Project Aegis selection. Believes Aditya influenced HR so Ramanand was marked “unavailable.” July WhatsApp ends in betrayal language and a block. On 17 Aug morning Aditya called briefly. Browser history shows job hunting, promotion appeals, then late searches for Mathsis news and Aditya Pokuri. Claims he stayed home with family all evening.',
    statement:
      '“We were both being considered for Project Aegis. I was told I was unavailable — I never got a call. I believe Aditya had something to do with it. ‘Lose everything you stole’ meant his career, not a threat. He called me that morning. I never went to Hotel Taj MG Road. I wanted an apology, not revenge.”',
    statementTaken:
      '2026-08-18 · MFB Statement · Insp. Hridayan Phukhan & Insp. Jai Abhinav',
    conflicts: [
      'WhatsApp: “lose everything you stole from me”',
      'Believes victim sabotaged Aegis selection',
      'Morning call with victim 17 Aug',
      'Late browser searches for victim / Mathsis news',
    ],
    risk: 'elevated',
    phone: '+91-98xxx-7741',
    email: 'r.vishwakarma@mail.example',
    unlockedSections: ['timeline', 'phone', 'evidence', 'deep'],
    timeline: [
      { time: '08:11', event: 'Incoming call from Aditya — 01:12' },
      { time: 'Day', event: 'Job / promotion appeal browsing' },
      { time: '21:24', event: 'Searches “Mathsis Labs news” / “Aditya Pokuri”' },
      { time: 'Eve', event: 'Claims home with family all evening' },
    ],
    phoneRecords: [
      { time: '08:11', dir: 'in', number: 'Aditya Pokuri', dur: '01:12' },
      { time: '09:48', dir: 'out', number: 'Mother', dur: '04:36' },
      { time: '11:27', dir: 'in', number: 'Aryan Menon', dur: '07:58' },
      { time: '18:09', dir: 'missed', number: 'Unknown', dur: '—' },
      { time: '20:11', dir: 'in', number: 'Aryan Menon', dur: '11:48' },
    ],
    evidenceLinks: ['EV-002', 'EV-008', 'EV-009'],
  },
  {
    id: 'POI-03',
    name: 'Teesha Maddeena Choudary',
    alias: 'Former research partner',
    portrait: '/portraits/poi-teesha-choudary.png',
    portraitInitials: 'TC',
    occupation: 'Former research partner',
    employer: 'Prior Mathsis / research circle',
    relationship: 'Former research partner · arranged final meeting',
    vitals: {
      age: 41,
      sex: 'Female',
      height: '165 cm',
      weight: '60 kg',
      shoeSize: 'UK 5 / EU 38',
      eyeColor: 'Brown',
      hair: 'Black, shoulder-length',
      bloodType: 'A+',
      handedness: 'Right',
      distinguishingMarks: 'None recorded',
      address: 'Executive housing — city south',
      dob: '1985-01-22',
      nationality: 'Indian',
      idDoc: 'Aadhaar · ****-****-1190',
    },
    background:
      'Former research partner. On 09 Aug messaged Aditya insisting on an in-person discussion about Project Aegis — refused to continue over text. Set Hotel Taj MG Road Conference Suite 408 for 19:15 on 17 Aug. Exhibit H / CCTV: enters suite 19:15 with victim reservation, exits 19:31, leaves hotel by 19:33 — before unknown individual enters at 19:35. Critical timeline witness; cleared of presence during fatal window per CCTV note, but meeting setup remains central.',
    statement:
      'Meeting arranged to discuss Project Aegis in person. Hotel CCTV and access log show departure from Suite 408 at 19:31 and hotel exit by 19:33. Investigator note: Teesha had already left before the fatal incident occurred.',
    statementTaken:
      '2026-08-18 · Corroborated by Exhibit H · Insp. Hridayan Phukhan & Insp. Jai Abhinav',
    conflicts: [
      'Arranged Suite 408 meeting about Project Aegis',
      'Last confirmed person with victim in suite',
      'Refused to discuss Aegis over text',
      'Left 4 minutes before unknown entrant',
    ],
    risk: 'moderate',
    phone: '+91-98xxx-5508',
    email: 't.choudary@mail.example',
    unlockedSections: ['timeline', 'phone', 'evidence', 'deep'],
    timeline: [
      { time: '09 Aug', event: 'Arranges Hotel Taj MG Road Suite 408 · 19:15' },
      { time: '19:15', event: 'Enters Suite 408 with victim reservation' },
      { time: '19:31', event: 'Exits Suite 408' },
      { time: '19:33', event: 'Exits hotel lobby (CCTV)' },
      { time: '19:35', event: 'Unknown individual enters hotel' },
    ],
    phoneRecords: [
      { time: '09 Aug', dir: 'out', number: 'Aditya Pokuri (WA)', dur: 'thread' },
    ],
    evidenceLinks: ['EV-001', 'EV-006'],
  },
  {
    id: 'POI-04',
    name: 'Agrim Mallik',
    alias: 'Fitness Coach',
    portrait: '/portraits/poi-agrim-mallik.png',
    portraitInitials: 'AM',
    occupation: 'Fitness Coach',
    employer: 'Private training',
    relationship: 'Former close friend · personal betrayal',
    vitals: {
      age: 29,
      sex: 'Male',
      height: '182 cm',
      weight: '84 kg',
      shoeSize: 'UK 10 / EU 44',
      eyeColor: 'Brown',
      hair: 'Black, short',
      bloodType: 'O+',
      handedness: 'Right',
      distinguishingMarks: 'Gym callus pattern both palms',
      address: 'City apartment — west cluster',
      dob: '1997-05-16',
      nationality: 'Indian',
      idDoc: 'Aadhaar · ****-****-6633',
    },
    background:
      'Met Aditya through a fitness program ~2 years prior; friendship ended after Agrim discovered Aditya’s affair with his girlfriend. WhatsApp includes face-to-face threat language. On 17 Aug called Aditya twice (no answer, then 54s). Browser history: deleted WhatsApp recovery, emotional cheating, counselling. Claims evening phone call with friend Rohan Mehta as alibi; denies Hotel Taj MG Road.',
    statement:
      '“I found out Aditya had been having an affair with my girlfriend. I told him we’d settle things face to face if we ever met again — I was angry, not planning to hurt him. I called him for closure on 17 August. I never went to Hotel Taj MG Road. Betrayal and murder are two very different things.”',
    statementTaken:
      '2026-08-18 · MFB Statement · Insp. Hridayan Phukhan & Insp. Jai Abhinav',
    conflicts: [
      'Affair with Agrim’s girlfriend',
      '“Settling this face to face” message',
      'Called victim twice on 17 Aug',
      'Browser: cheating / deleted message recovery',
    ],
    risk: 'elevated',
    phone: '+91-98xxx-2290',
    email: 'agrim.coach@mail.example',
    unlockedSections: ['timeline', 'phone', 'evidence'],
    timeline: [
      { time: '16:11', event: 'Outgoing to Aditya — no answer' },
      { time: '16:13', event: 'Outgoing to Aditya — 00:54' },
      { time: '19:24', event: 'Long incoming call — Rohan Mehta 18:36' },
      { time: 'Eve', event: 'Denies Hotel Taj MG Road presence' },
    ],
    phoneRecords: [
      { time: '07:41', dir: 'in', number: 'Princess ❤', dur: '09:14' },
      { time: '16:11', dir: 'out', number: 'Aditya Pokuri', dur: 'No Answer' },
      { time: '16:13', dir: 'out', number: 'Aditya Pokuri', dur: '00:54' },
      { time: '19:24', dir: 'in', number: 'Rohan Mehta', dur: '18:36' },
      { time: '20:41', dir: 'missed', number: 'Unknown', dur: '—' },
    ],
    evidenceLinks: ['EV-004', 'EV-008', 'EV-009'],
  },
  {
    id: 'POI-05',
    name: 'Monish Senthilkumar',
    alias: 'Professor',
    portrait: '/portraits/poi-monish-senthilkumar.png',
    portraitInitials: 'MS',
    occupation: 'Professor of Artificial Intelligence',
    employer: 'University Faculty',
    relationship: 'Former research associate supervisor',
    vitals: {
      age: 52,
      sex: 'Male',
      height: '174 cm',
      weight: '79 kg',
      shoeSize: 'UK 8 / EU 42',
      eyeColor: 'Brown',
      hair: 'Salt-and-pepper',
      bloodType: 'A-',
      handedness: 'Right',
      distinguishingMarks: 'Reading glasses wear marks',
      address: 'Faculty quarters',
      dob: '1974-11-08',
      nationality: 'Indian',
      idDoc: 'Aadhaar · ****-****-9077',
    },
    background:
      'Former research collaborator of Aditya. Accused of publishing Aditya’s research without credit; civil lawsuit filed. Legal notice received 12 Aug — “This isn’t over.” On 17 Aug heavy counsel contact; missed call from Aditya; postgraduate lecture claimed as alibi with attendance + classroom CCTV. Browser history: plagiarism defence and copyright law.',
    statement:
      '“Aditya accused me of publishing research he claimed was exclusively his. I received the legal notice on 12 August. I was frustrated — that does not make me a murderer. I was delivering my scheduled postgraduate lecture that evening. I intended to defend myself in court, not through violence.”',
    statementTaken:
      '2026-08-18 · MFB Statement · Insp. Hridayan Phukhan & Insp. Jai Abhinav',
    conflicts: [
      'Authorship / plagiarism lawsuit',
      'Legal notice 12 Aug — “This isn’t over”',
      'Missed/attempted contact with victim 17 Aug',
      'Career destruction motive',
    ],
    risk: 'elevated',
    phone: '+91-98xxx-4418',
    email: 'm.senthilkumar@univ.example',
    unlockedSections: ['timeline', 'phone', 'evidence'],
    timeline: [
      { time: '09:27', event: 'Long call — Advocate R. Srinivasan' },
      { time: '11:58', event: 'Missed call from Aditya' },
      { time: '13:02', event: 'Outgoing to Aditya — no answer' },
      { time: 'Eve', event: 'Claims postgraduate lecture alibi' },
    ],
    phoneRecords: [
      { time: '09:27', dir: 'out', number: 'Advocate R. Srinivasan', dur: '12:46' },
      { time: '11:58', dir: 'missed', number: 'Aditya Pokuri', dur: '—' },
      { time: '12:46', dir: 'in', number: 'Advocate R. Srinivasan', dur: '09:11' },
      { time: '13:02', dir: 'out', number: 'Aditya Pokuri', dur: 'No Answer' },
      { time: '16:48', dir: 'out', number: 'Advocate R. Srinivasan', dur: '05:24' },
    ],
    evidenceLinks: ['EV-005', 'EV-008', 'EV-009'],
  },
  {
    id: 'POI-06',
    name: 'Neel Nikhil',
    alias: 'Friend',
    portrait: '/portraits/poi-neel-nikhil.png',
    portraitInitials: 'NN',
    occupation: 'Civilian associate',
    employer: '—',
    relationship: 'Personal friend · non-hostile contact',
    vitals: {
      age: 27,
      sex: 'Male',
      height: '175 cm',
      weight: '70 kg',
      shoeSize: 'UK 8 / EU 42',
      eyeColor: 'Brown',
      hair: 'Black',
      bloodType: 'B+',
      handedness: 'Right',
      distinguishingMarks: 'None recorded',
      address: 'City — same social circle',
      dob: '1999-02-02',
      nationality: 'Indian',
      idDoc: 'Aadhaar · ****-****-2201',
    },
    background:
      'Casual friend of Aditya. WhatsApp shows light banter about a “top secret” project and repeated invites to game night that Aditya declines for work. On 12 Aug sends supportive message about stress. No recovered threats, financial links, or hotel presence indicators. Retained as POI for proximity and knowledge of victim’s classified workload.',
    statement:
      'No formal hostile statement on file. Chat corpus reflects friendship without confrontation. Subject not recorded at Hotel Taj MG Road in Exhibit H window.',
    statementTaken: '2026-08-18 · Device extract only — interview pending',
    conflicts: [
      'Knew victim was under work stress',
      'Aware of “top secret” project framing',
      'Last supportive contact 12 Aug',
    ],
    risk: 'low',
    phone: '+91-98xxx-1004',
    email: 'neel.nikhil@mail.example',
    unlockedSections: ['timeline', 'evidence'],
    timeline: [
      { time: '10–12 Aug', event: 'Friendly WhatsApp contact' },
      { time: '12 Aug', event: '“don’t disappear on me” / support message' },
      { time: '17 Aug', event: 'No Exhibit H hotel presence' },
    ],
    phoneRecords: [
      { time: '—', dir: 'out', number: 'No 17 Aug CDR in packet', dur: '—' },
    ],
    evidenceLinks: ['EV-007'],
  },
  {
    id: 'POI-07',
    name: 'Anagha',
    alias: 'Director of Finance',
    portrait: '/portraits/poi-anagha.png',
    portraitInitials: 'AN',
    occupation: 'Director of Finance',
    employer: 'Mathsis Labs',
    relationship:
      'Director of Finance · Project Aegis funding trail · Listed contact: Makarand Suryakant Girawale — personal associate',
    vitals: {
      age: 30,
      sex: 'Female',
      height: '168 cm',
      weight: '58 kg',
      shoeSize: 'UK 6 / EU 39',
      eyeColor: 'Brown',
      hair: 'Black, long',
      bloodType: 'O-',
      handedness: 'Right',
      distinguishingMarks: 'None recorded',
      address: 'On file — sealed',
      dob: '1996-07-19',
      nationality: 'Indian',
      idDoc: 'Aadhaar · ****-****-5582',
    },
    background:
      'Director of Finance at Mathsis Labs for years overlapping Aditya’s tenure. Civilian registry cross-index lists Makarand Suryakant Girawale as her emergency / next-of-kin contact (family friend) on a prior residential form — personal associate only; no operational link established. Internal audit found ~₹5 crore redirected to Project Aegis without full authorization. Heated board confrontation 12 Aug. Chat shows threat to report to Board. Alibi: left office after 18:00, Olive Garden dinner — reservation, payment, CCTV claimed. Browser history dense with Companies Act / fraud reporting research.',
    statement:
      '“Approximately ₹5 crore had been redirected to Project Aegis without complete financial authorization. I recommended funding be frozen pending Board review. Voices were raised on 12 August — professionally. I did not threaten him with harm; I threatened a Board report. I was at dinner that evening. My responsibility was to protect Mathsis Labs and its shareholders.”',
    statementTaken:
      '2026-08-18 · MFB Statement · Insp. Hridayan Phukhan & Insp. Jai Abhinav',
    conflicts: [
      '₹5 crore unauthorized Aegis transfer dispute',
      'Heated board argument 12 Aug',
      'Threatened Board report',
      'Extensive fraud / governance search history 17 Aug',
    ],
    risk: 'elevated',
    phone: '+91-98xxx-8800',
    email: 'anagha.finance@mathsis.example',
    unlockedSections: ['timeline', 'phone', 'evidence', 'deep'],
    timeline: [
      { time: '10:17', event: 'Incoming call from Aditya — 01:48' },
      { time: '10:54', event: 'Outgoing call to Aditya — 00:36' },
      { time: '18:34', event: 'Restaurant reservation call' },
      { time: '18:00+', event: 'Claims Olive Garden dinner alibi' },
      { time: '20:58', event: 'Searches Mathsis / Aditya breaking news' },
    ],
    phoneRecords: [
      { time: '08:32', dir: 'in', number: 'Board Chairman', dur: '06:41' },
      { time: '10:17', dir: 'in', number: 'Aditya Pokuri', dur: '01:48' },
      { time: '10:54', dir: 'out', number: 'Aditya Pokuri', dur: '00:36' },
      { time: '17:56', dir: 'in', number: 'Board Chairman', dur: '09:11' },
      { time: '18:34', dir: 'out', number: 'Restaurant Reservation', dur: '00:51' },
    ],
    evidenceLinks: ['EV-003', 'EV-008', 'EV-009', 'EV-ENC-01'],
  },
]

export interface TimelineEvent {
  id: string
  time: string
  title: string
  detail: string
  source: string
  severity: 'routine' | 'notable' | 'critical'
}

export const TIMELINE: TimelineEvent[] = [
  {
    id: 'T-01',
    time: '2026-07-14 · evening',
    title: 'Friendship rupture — Ramanand',
    detail:
      'WhatsApp confrontation over Project Aegis selection; contact blocked after threat-adjacent message.',
    source: 'EV-002',
    severity: 'notable',
  },
  {
    id: 'T-02',
    time: '2026-07-29',
    title: 'Plagiarism dispute escalates',
    detail:
      'Aditya tells Monish legal action is already underway over research authorship.',
    source: 'EV-005',
    severity: 'notable',
  },
  {
    id: 'T-03',
    time: '2026-08-08',
    title: '₹5 crore transfer challenged',
    detail:
      'Director of Finance Anagha confronts Aditya over unauthorized R&D reallocation to Aegis.',
    source: 'EV-003',
    severity: 'critical',
  },
  {
    id: 'T-04',
    time: '2026-08-08 · evening',
    title: 'Agrim confronts affair',
    detail:
      'Agrim Mallik confronts Aditya after seeing messages with his girlfriend.',
    source: 'EV-004',
    severity: 'notable',
  },
  {
    id: 'T-05',
    time: '2026-08-09',
    title: 'Teesha sets hotel meeting',
    detail:
      'Teesha insists on in-person talk about Project Aegis — Hotel Taj MG Road Suite 408, 19:15.',
    source: 'EV-006',
    severity: 'critical',
  },
  {
    id: 'T-06',
    time: '2026-08-11',
    title: 'Face-to-face threat language',
    detail:
      'Agrim: “If I see you again, we’re settling this face to face.”',
    source: 'EV-004',
    severity: 'critical',
  },
  {
    id: 'T-07',
    time: '2026-08-12',
    title: 'Board clash + legal notice',
    detail:
      'Heated executive board argument with Anagha. Monish receives civil legal notice — “This isn’t over.”',
    source: 'EV-003 / EV-005',
    severity: 'critical',
  },
  {
    id: 'T-08',
    time: '2026-08-17 · 08:11',
    title: 'Morning call — Ramanand',
    detail: 'Aditya calls Ramanand for 01:12. Ramanand: brief, unimportant.',
    source: 'EV-008',
    severity: 'notable',
  },
  {
    id: 'T-09',
    time: '2026-08-17 · 19:15',
    title: 'Suite 408 accessed',
    detail:
      'Conference Suite 408 opened on Aditya Pokuri reservation. Teesha enters.',
    source: 'EV-001',
    severity: 'critical',
  },
  {
    id: 'T-10',
    time: '2026-08-17 · 19:31–19:33',
    title: 'Teesha departs hotel',
    detail:
      'Teesha exits suite, Level 4 lift, then main lobby. Cleared before fatal window per CCTV note.',
    source: 'EV-001',
    severity: 'critical',
  },
  {
    id: 'T-11',
    time: '2026-08-17 · 19:35',
    title: 'Unknown entrant',
    detail: 'Unidentified individual enters Hotel Taj MG Road.',
    source: 'EV-001',
    severity: 'critical',
  },
  {
    id: 'T-12',
    time: '2026-08-18 · morning',
    title: 'Case DIGITAL DOOMSDAY opened',
    detail:
      'MFB Digital Evidence Division opens DD-2026-0817. Leads: Insp. Hridayan Phukhan & Insp. Jai Abhinav.',
    source: 'Case Management',
    severity: 'routine',
  },
]

export interface CrisisItem {
  id: string
  time: string
  title: string
  body: string
  code: string
  priority: 'P1' | 'P2' | 'P3'
}

export const CRISIS_FEED: CrisisItem[] = [
  {
    id: 'CF-01',
    time: '08:00',
    title: 'Case File Opened — DIGITAL DOOMSDAY',
    body: 'DD-2026-0817 initialized. Homicide of Aditya Pokuri at Hotel Taj MG Road under MFB Digital Evidence Division.',
    code: 'NOTIF-SYS',
    priority: 'P1',
  },
  {
    id: 'CF-02',
    time: '09:10',
    title: 'Exhibit H Ingested',
    body: 'Hotel Taj MG Road access log + CCTV chain for Suite 408 logged as EV-001.',
    code: 'HOT-408',
    priority: 'P1',
  },
  {
    id: 'CF-03',
    time: '10:05',
    title: 'WhatsApp Corpus Recovered',
    body: 'POI chat extracts for Ramanand, Teesha, Agrim, Monish, Anagha, Neel Nikhil added to evidence board.',
    code: 'MOB-WA',
    priority: 'P1',
  },
  {
    id: 'CF-04',
    time: '11:00',
    title: 'Finance Trail Flagged',
    body: '₹5 crore Project Aegis reallocation dispute escalated — Board / audit angle active (Anagha / Director of Finance).',
    code: 'FIN-5CR',
    priority: 'P1',
  },
  {
    id: 'CF-05',
    time: '12:30',
    title: 'Browser Histories Carved',
    body: '17 Aug Chrome histories show late searches for victim name across multiple POI devices.',
    code: 'BRW-17',
    priority: 'P2',
  },
  {
    id: 'CF-06',
    time: '14:00',
    title: 'Aegis Brief Locked',
    body: 'Encrypted Project Aegis container EV-ENC-01 awaiting authorized unit key.',
    code: 'AEG-ENC',
    priority: 'P1',
  },
  {
    id: 'CF-07',
    time: '16:20',
    title: 'Journalist Device Note',
    body: 'Abhinandan Paul: no direct digital contact with victim recovered — treat movement gap carefully.',
    code: 'POI-01',
    priority: 'P2',
  },
]

export const COMMUNICATIONS = [
  {
    id: 'COM-01',
    channel: 'MFB Secure',
    from: 'Insp. Hridayan Phukhan',
    to: 'Unit Blackbox',
    time: '2026-08-18 · 08:12',
    subject: 'DIGITAL DOOMSDAY — tasking',
    preview:
      'Prioritize Suite 408 timeline, Teesha exit window, and identity of 19:35 entrant.',
  },
  {
    id: 'COM-02',
    channel: 'Mathsis Legal Hold',
    from: 'Mathsis Labs Counsel',
    to: 'MFB Digital Evidence',
    time: '2026-08-18 · 09:40',
    subject: 'Project Aegis materials',
    preview:
      'Encrypted Aegis brief produced under seal. Director of Finance (Anagha) cooperation letter attached.',
  },
  {
    id: 'COM-03',
    channel: 'Hotel Security',
    from: 'Hotel Taj MG Road SOC',
    to: 'MFB',
    time: '2026-08-18 · 10:15',
    subject: 'CCTV continuity — Level 4',
    preview:
      'Lobby and lift cameras continuous 19:00–20:00. Suite interior camera not installed.',
  },
  {
    id: 'COM-04',
    channel: 'University Faculty',
    from: 'Dean’s Office',
    to: 'MFB',
    time: '2026-08-18 · 13:05',
    subject: 'Lecture attendance — Monish Senthilkumar',
    preview:
      'Postgraduate lecture roster and classroom CCTV available for 17 Aug evening window.',
  },
]

export const FORENSICS = [
  {
    id: 'FOR-01',
    title: 'Hotel Access Log Verification',
    status: 'Complete',
    analyst: 'MFB Digital Trace',
    finding:
      'Exhibit H hash-verified. Teesha exit at 19:31–19:33 precedes unknown entrant at 19:35.',
  },
  {
    id: 'FOR-02',
    title: 'WhatsApp Corpus Triage',
    status: 'Complete',
    analyst: 'Unit 7 — Mobile',
    finding:
      'Six POI threads + victim device meeting arrange with Teesha recovered. No direct chats with Abhinandan.',
  },
  {
    id: 'FOR-03',
    title: 'Browser History Carve — 17 Aug',
    status: 'In Progress',
    analyst: 'Disk Desk',
    finding:
      'Late-evening “Aditya Pokuri” / “Mathsis Labs” queries across multiple POI profiles.',
  },
  {
    id: 'FOR-04',
    title: 'Project Aegis Container',
    status: 'Awaiting Results',
    analyst: 'Crypto Unit',
    finding: 'EV-ENC-01 locked. Key distribution pending authorized field units.',
  },
]

export const ACTIVITY = [
  {
    id: 'ACT-01',
    time: '08:00',
    text: 'Case DIGITAL DOOMSDAY opened — victim Aditya Pokuri.',
  },
  {
    id: 'ACT-02',
    time: '09:10',
    text: 'Exhibit H (Suite 408 access) logged.',
  },
  {
    id: 'ACT-03',
    time: '11:20',
    text: 'Teesha meeting thread recovered from victim device.',
  },
  {
    id: 'ACT-04',
    time: '14:00',
    text: 'Project Aegis encrypted brief entered as EV-ENC-01.',
  },
  {
    id: 'ACT-05',
    time: '16:20',
    text: 'Seven POIs loaded into Suspect Database.',
  },
]
