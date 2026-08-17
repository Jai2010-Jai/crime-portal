export interface TeamMember {
  realName: string
  agentName: string
  /** Public path or remote URL. */
  photo: string
}

export interface TeamProfile {
  id: string
  /** Login team name (case-insensitive match). */
  name: string
  slug: string
  members: TeamMember[]
}

/** Investigation units — seeded from roster. */
export const TEAM_ROSTER: TeamProfile[] = [
  {
    id: "team-trace",
    name: "TEAM-TRACE",
    slug: "team-trace",
    members: [
      { realName: "Aditi Aryan", agentName: "Agent ARYAN", photo: "/teams/team-trace/member-1.png" },
      { realName: "Mansi Sathish", agentName: "Agent SATHISH", photo: "/teams/team-trace/member-2.jpeg" },
      { realName: "Antara Ghosh Raj", agentName: "Agent RAJ", photo: "/teams/team-trace/member-3.jpeg" },
      { realName: "Ruhika Nadikatla", agentName: "Agent NADIKATLA", photo: "/teams/team-trace/member-4.jpeg" },
    ],
  },
  {
    id: "team-vector",
    name: "TEAM-VECTOR",
    slug: "team-vector",
    members: [
      { realName: "Lakshit Garg", agentName: "Agent GARG", photo: "/teams/team-vector/member-1.png" },
      { realName: "Geetesh Reddy Mutra", agentName: "Agent MUTRA", photo: "/teams/team-vector/member-2.jpg" },
      { realName: "Vasundhara Narain", agentName: "Agent NARAIN", photo: "/teams/team-vector/member-3.jpg" },
      { realName: "Abhinobo Bhattacharjee", agentName: "Agent BHATTACHARJEE", photo: "/teams/team-vector/member-4.jpg" },
    ],
  },
  {
    id: "team-nexus",
    name: "TEAM-NEXUS",
    slug: "team-nexus",
    members: [
      { realName: "Aditya Baran Singh", agentName: "Agent SINGH", photo: "/teams/team-nexus/member-1.jpg" },
      { realName: "Nivrit Kavali", agentName: "Agent KAVALI", photo: "/teams/team-nexus/member-2.jpg" },
      { realName: "Tanmay Gupta", agentName: "Agent GUPTA", photo: "/teams/team-nexus/member-3.jpg" },
      { realName: "Ahwan Pradhan", agentName: "Agent PRADHAN", photo: "/teams/team-nexus/member-4.jpg" },
    ],
  },
  {
    id: "team-grid",
    name: "TEAM-GRID",
    slug: "team-grid",
    members: [
      { realName: "Riddhiman Mahesh Engulwar", agentName: "Agent ENGULWAR", photo: "/teams/team-grid/member-1.jpg" },
      { realName: "Ahwan Pradhan", agentName: "Agent PRADHAN", photo: "/teams/team-grid/member-2.jpg" },
      { realName: "Shreyansh Kanungo", agentName: "Agent KANUNGO", photo: "/teams/team-grid/member-3.jpg" },
      { realName: "Dakshayan Pathak", agentName: "Agent PATHAK", photo: "/teams/team-grid/member-4.jpg" },
    ],
  },
  {
    id: "team-signal",
    name: "TEAM-SIGNAL",
    slug: "team-signal",
    members: [
      { realName: "Nikunj Goyal", agentName: "Agent GOYAL", photo: "/teams/team-signal/member-1.jpg" },
      { realName: "Surya", agentName: "Agent SURYA", photo: "/teams/team-signal/member-2.jpg" },
      { realName: "Gautham Nidhish", agentName: "Agent NIDHISH", photo: "/teams/team-signal/member-3.jpg" },
      { realName: "Shayaan", agentName: "Agent SHAYAAN", photo: "/teams/team-signal/member-4.jpg" },
    ],
  },
  {
    id: "team-archive",
    name: "TEAM-ARCHIVE",
    slug: "team-archive",
    members: [
      { realName: "Abhirat Kashyap", agentName: "Agent KASHYAP", photo: "/teams/team-archive/member-1.jpg" },
      { realName: "Syed Rayhan Bilgrami", agentName: "Agent BILGRAMI", photo: "/teams/team-archive/member-2.jpg" },
      { realName: "Bhagyesh Pal", agentName: "Agent PAL", photo: "/teams/team-archive/member-3.jpg" },
      { realName: "Rohit Sinha", agentName: "Agent SINHA", photo: "/teams/team-archive/member-4.jpeg" },
    ],
  },
  {
    id: "team-proxy",
    name: "TEAM-PROXY",
    slug: "team-proxy",
    members: [
      { realName: "ISHAAN", agentName: "Agent ISHAAN", photo: "/teams/team-proxy/member-1.jpg" },
      { realName: "PRANAV NARASIMHA KOTA", agentName: "Agent KOTA", photo: "/teams/team-proxy/member-2.jpg" },
      { realName: "AVANINDRA SHARAN SRIVASTAVA", agentName: "Agent SRIVASTAVA", photo: "/teams/team-proxy/member-3.jpg" },
      { realName: "ANCHIT ANAND", agentName: "Agent ANAND", photo: "/teams/team-proxy/member-4.jpg" },
    ],
  },
  {
    id: "team-cipher",
    name: "TEAM-CIPHER",
    slug: "team-cipher",
    members: [
      { realName: "Janya Ambati", agentName: "Agent AMBATI", photo: "/teams/team-cipher/member-1.svg" },
      { realName: "Laasya Dutta", agentName: "Agent DUTTA", photo: "/teams/team-cipher/member-2.png" },
      { realName: "Jayita Bhatia", agentName: "Agent BHATIA", photo: "/teams/team-cipher/member-3.png" },
      { realName: "Yashika Chowdary", agentName: "Agent CHOWDARY", photo: "/teams/team-cipher/member-4.png" },
    ],
  },
  {
    id: "team-frame",
    name: "TEAM-FRAME",
    slug: "team-frame",
    members: [
      { realName: "Sanvi Gupta", agentName: "Agent GUPTA", photo: "/teams/team-frame/member-1.svg" },
      { realName: "Ankitha Kumarswamy", agentName: "Agent KUMARSWAMY", photo: "/teams/team-frame/member-2.jpeg" },
      { realName: "Anika Jain", agentName: "Agent JAIN", photo: "/teams/team-frame/member-3.png" },
      { realName: "Aarna Dass", agentName: "Agent DASS", photo: "/teams/team-frame/member-4.png" },
    ],
  },
  {
    id: "team-pulse",
    name: "TEAM-PULSE",
    slug: "team-pulse",
    members: [
      { realName: "Ishaan Singh", agentName: "Agent SINGH", photo: "/teams/team-pulse/member-1.jpg" },
      { realName: "Anvi Bora", agentName: "Agent BORA", photo: "/teams/team-pulse/member-2.jpg" },
      { realName: "Varun Shrivas Chebrolu", agentName: "Agent CHEBROLU", photo: "/teams/team-pulse/member-3.jpg" },
      { realName: "Abhan Das", agentName: "Agent DAS", photo: "/teams/team-pulse/member-4.jpg" },
    ],
  },
  {
    id: "team-index",
    name: "TEAM-INDEX",
    slug: "team-index",
    members: [
      { realName: "Harshika Verma", agentName: "Agent VERMA", photo: "/teams/team-index/member-1.jpeg" },
      { realName: "Meghana V Nambiar", agentName: "Agent NAMBIAR", photo: "/teams/team-index/member-2.jpeg" },
      { realName: "Miraya Choudhury", agentName: "Agent CHOUDHURY", photo: "/teams/team-index/member-3.jpeg" },
      { realName: "Pallavi Phukan", agentName: "Agent PHUKAN", photo: "/teams/team-index/member-4.jpeg" },
    ],
  },
  {
    id: "team-node",
    name: "TEAM-NODE",
    slug: "team-node",
    members: [
      { realName: "Anushka Verma", agentName: "Agent VERMA", photo: "/teams/team-node/member-1.jpg" },
      { realName: "Aarika Mishra", agentName: "Agent MISHRA", photo: "/teams/team-node/member-2.jpeg" },
      { realName: "Sakshi VP", agentName: "Agent VP", photo: "/teams/team-node/member-3.jpeg" },
      { realName: "Sarah Ipe", agentName: "Agent IPE", photo: "/teams/team-node/member-4.jpeg" },
    ],
  },
  {
    id: "team-shift",
    name: "TEAM-SHIFT",
    slug: "team-shift",
    members: [
      { realName: "Advaita Sharma", agentName: "Agent SHARMA", photo: "/teams/team-shift/member-1.jpeg" },
      { realName: "Vanshi Arora", agentName: "Agent ARORA", photo: "/teams/team-shift/member-2.jpeg" },
      { realName: "Shreya Jaic", agentName: "Agent JAIC", photo: "/teams/team-shift/member-3.jpeg" },
      { realName: "Advika Jain", agentName: "Agent JAIN", photo: "/teams/team-shift/member-4.jpeg" },
    ],
  },
  {
    id: "team-sector",
    name: "TEAM-SECTOR",
    slug: "team-sector",
    members: [
      { realName: "Shawn Davis.K", agentName: "Agent DAVIS", photo: "/teams/team-sector/member-1.png" },
      { realName: "Shravan Ramesh.S", agentName: "Agent RAMESH", photo: "/teams/team-sector/member-2.svg" },
      { realName: "Nidhish", agentName: "Agent NIDHISH", photo: "/teams/team-sector/member-3.png" },
      { realName: "Shubham", agentName: "Agent SHUBHAM", photo: "/teams/team-sector/member-4.png" },
    ],
  },
  {
    id: "team-orbit",
    name: "TEAM-ORBIT",
    slug: "team-orbit",
    members: [
      { realName: "Devanshi Nayak", agentName: "Agent NAYAK", photo: "/teams/team-orbit/member-1.jpeg" },
      { realName: "Saanvi Khanna", agentName: "Agent KHANNA", photo: "/teams/team-orbit/member-2.svg" },
      { realName: "Utplakshi Singh", agentName: "Agent SINGH", photo: "/teams/team-orbit/member-3.jpeg" },
      { realName: "Jhillika Jeetendra Valecha", agentName: "Agent VALECHA", photo: "/teams/team-orbit/member-4.jpeg" },
    ],
  },
  {
    id: "team-static",
    name: "TEAM-STATIC",
    slug: "team-static",
    members: [
      { realName: "Kavin Agarwal", agentName: "Agent AGARWAL", photo: "/teams/team-static/member-1.jpg" },
      { realName: "Pranav Jayamohan", agentName: "Agent JAYAMOHAN", photo: "/teams/team-static/member-2.jpg" },
      { realName: "Arav Kumar Kondal", agentName: "Agent KONDAL", photo: "/teams/team-static/member-3.jpg" },
      { realName: "Shaswat Gupta", agentName: "Agent GUPTA", photo: "/teams/team-static/member-4.png" },
    ],
  },
  {
    id: "team-parallax",
    name: "TEAM-PARALLAX",
    slug: "team-parallax",
    members: [
      { realName: "Parth Killa", agentName: "Agent KILLA", photo: "/teams/team-parallax/member-1.jpg" },
      { realName: "Arnav Sangle", agentName: "Agent SANGLE", photo: "/teams/team-parallax/member-2.jpg" },
      { realName: "Aarit Guha", agentName: "Agent GUHA", photo: "/teams/team-parallax/member-3.svg" },
      { realName: "Aarwin Sharma", agentName: "Agent SHARMA", photo: "/teams/team-parallax/member-4.jpg" },
    ],
  },
  {
    id: "team-axis",
    name: "TEAM-AXIS",
    slug: "team-axis",
    members: [
      { realName: "Aahana", agentName: "Agent AAHANA", photo: "/teams/team-axis/member-1.jpg" },
      { realName: "Varshini", agentName: "Agent VARSHINI", photo: "/teams/team-axis/member-2.jpg" },
      { realName: "Noor", agentName: "Agent NOOR", photo: "/teams/team-axis/member-3.jpg" },
      { realName: "Lohitha", agentName: "Agent LOHITHA", photo: "/teams/team-axis/member-4.jpg" },
    ],
  },
  {
    id: "team-prism",
    name: "TEAM-PRISM",
    slug: "team-prism",
    members: [
      { realName: "Nimish", agentName: "Agent NIMISH", photo: "/teams/team-prism/member-1.svg" },
      { realName: "Apoorv Singh", agentName: "Agent SINGH", photo: "/teams/team-prism/member-2.svg" },
      { realName: "Aswath Muthukumar", agentName: "Agent MUTHUKUMAR", photo: "/teams/team-prism/member-3.svg" },
      { realName: "Deepjoy Saha", agentName: "Agent SAHA", photo: "/teams/team-prism/member-4.svg" },
    ],
  },
  {
    id: "team-test-1",
    name: "TEAM-TEST-1",
    slug: "team-test-1",
    members: [
      { realName: "Aisha Verma", agentName: "Agent NIGHTWIRE", photo: "/teams/team-prism/member-1.svg" },
      { realName: "Rohan Mehta", agentName: "Agent CIPHER", photo: "/teams/team-prism/member-2.svg" },
      { realName: "Neha Kapoor", agentName: "Agent SHADOWFOX", photo: "/teams/team-prism/member-3.svg" },
      { realName: "Kabir Shah", agentName: "Agent IRONVEIL", photo: "/teams/team-prism/member-4.svg" },
    ],
  },
  {
    id: "team-test-2",
    name: "TEAM-TEST-2",
    slug: "team-test-2",
    members: [
      { realName: "Maya Iyer", agentName: "Agent GHOSTLINE", photo: "/teams/team-cipher/member-1.svg" },
      { realName: "Arjun Nair", agentName: "Agent RAVENLOCK", photo: "/teams/team-cipher/member-2.png" },
      { realName: "Diya Banerjee", agentName: "Agent SILENTAXE", photo: "/teams/team-cipher/member-3.png" },
      { realName: "Vihaan Rao", agentName: "Agent COLDSIGNAL", photo: "/teams/team-cipher/member-4.png" },
    ],
  },
  {
    id: "team-test-3",
    name: "TEAM-TEST-3",
    slug: "team-test-3",
    members: [
      { realName: "Sara Khan", agentName: "Agent BLACKTRACE", photo: "/teams/team-frame/member-1.svg" },
      { realName: "Dev Patel", agentName: "Agent REDVECTOR", photo: "/teams/team-frame/member-2.jpeg" },
      { realName: "Ananya Joshi", agentName: "Agent NULLPOINT", photo: "/teams/team-frame/member-3.png" },
      { realName: "Ishaan Malik", agentName: "Agent ASHPROTOCOL", photo: "/teams/team-frame/member-4.png" },
    ],
  },
  {
    id: "team-test-4",
    name: "TEAM-TEST-4",
    slug: "team-test-4",
    members: [
      { realName: "Zara Hussain", agentName: "Agent VOXKNIFE", photo: "/teams/team-orbit/member-2.svg" },
      { realName: "Reyansh Gupta", agentName: "Agent GLASSHOUND", photo: "/teams/team-sector/member-2.svg" },
      { realName: "Kiara Das", agentName: "Agent STORMARCHIVE", photo: "/teams/team-parallax/member-3.svg" },
      { realName: "Aarav Pillai", agentName: "Agent QUIETBLADE", photo: "/teams/team-prism/member-1.svg" },
    ],
  },
  {
    id: "team-xation",
    name: "TEAM-XATION",
    slug: "team-xation",
    members: [
      { realName: "Vennalla Polana", agentName: "Agent NIGHTVEIL", photo: "/teams/team-xation/member-1.jpg" },
      { realName: "Siri Polana", agentName: "Agent ECHOLOCK", photo: "/teams/team-xation/member-2.jpg" },
      { realName: "Jyothi Kothinti", agentName: "Agent SOLTRACE", photo: "/teams/team-xation/member-3.jpg" },
      { realName: "Arjun Mahadev", agentName: "Agent IRONRAVEN", photo: "/teams/team-xation/member-4.jpg" },
    ],
  },
]

export function findTeamByName(teamName: string): TeamProfile | undefined {
  const needle = teamName.trim().toUpperCase()
  return TEAM_ROSTER.find((t) => t.name.toUpperCase() === needle)
}

export function findTeamBySlug(slug: string): TeamProfile | undefined {
  return TEAM_ROSTER.find((t) => t.slug === slug)
}

/** Normalize a member row from admin / Firestore / local storage. */
export function normalizeTeamMember(
  raw: Partial<TeamMember> | null | undefined,
  fallbackPhoto = '',
): TeamMember {
  const row = raw ?? {}
  // Empty string must fall through — global mirror used to write photo:"" and
  // that wiped both seed art and synced portraits on other browsers.
  const photo = String(row.photo ?? '').trim() || fallbackPhoto
  return {
    realName: String(row.realName ?? '').trim(),
    agentName: String(row.agentName ?? 'Agent Unknown').trim() || 'Agent Unknown',
    photo,
  }
}

/** Apply a live roster override on top of the bundled seed profile. */
export function mergeTeamProfile(
  base: TeamProfile,
  override?: Partial<TeamProfile> | null,
): TeamProfile {
  if (!override) return base
  const membersRaw = Array.isArray(override.members) ? override.members : null
  return {
    id: String(override.id ?? base.id),
    name: String(override.name ?? base.name).trim() || base.name,
    slug: String(override.slug ?? base.slug),
    members: membersRaw
      ? membersRaw.map((m, i) =>
          normalizeTeamMember(m, base.members[i]?.photo ?? ''),
        )
      : base.members,
  }
}

/**
 * Full roster for admin / welcome: bundled teams + live overrides.
 * Override-only slugs (not in seed) are appended.
 */
export function resolveTeamRoster(
  overrides?: Record<string, TeamProfile> | null,
): TeamProfile[] {
  const map = overrides && typeof overrides === 'object' ? overrides : {}
  const seen = new Set<string>()
  const out: TeamProfile[] = []
  for (const base of TEAM_ROSTER) {
    seen.add(base.slug)
    out.push(mergeTeamProfile(base, map[base.slug]))
  }
  for (const [slug, profile] of Object.entries(map)) {
    if (seen.has(slug) || !profile) continue
    out.push(
      mergeTeamProfile(
        {
          id: slug,
          name: profile.name || slug,
          slug,
          members: [],
        },
        profile,
      ),
    )
  }
  return out
}

export function resolveTeamBySlug(
  slug: string,
  overrides?: Record<string, TeamProfile> | null,
): TeamProfile | undefined {
  return resolveTeamRoster(overrides).find((t) => t.slug === slug)
}

/**
 * Per-team access keys (demo auth + local directory).
 * Team name is case-insensitive; password match is case-insensitive.
 */
export const TEAM_ACCESS_KEYS: Record<string, string> = {
  'TEAM-TRACE': 'TRC-4827',
  'TEAM-VECTOR': 'VEC-9136',
  'TEAM-NEXUS': 'NXS-2741',
  'TEAM-GRID': 'GRD-6508',
  'TEAM-SIGNAL': 'SGN-3815',
  'TEAM-ARCHIVE': 'ARC-7294',
  'TEAM-PROXY': 'PRX-5163',
  'TEAM-CIPHER': 'CPR-8472',
  'TEAM-FRAME': 'FRM-2938',
  'TEAM-PULSE': 'PLS-6047',
  'TEAM-INDEX': 'IDX-1759',
  'TEAM-NODE': 'NDE-4386',
  'TEAM-SHIFT': 'SFT-8215',
  'TEAM-SECTOR': 'SEC-3674',
  'TEAM-ORBIT': 'ORB-9502',
  'TEAM-STATIC': 'STC-7148',
  'TEAM-PARALLAX': 'PRL-2865',
  'TEAM-AXIS': 'AXS-5931',
  'TEAM-PRISM': 'PRS-4068',
}

/** @deprecated Prefer TEAM_ACCESS_KEYS — kept for older UI hints. */
export const DEMO_PASSWORD = TEAM_ACCESS_KEYS['TEAM-TRACE']

export function checkTeamAccessKey(
  teamName: string,
  password: string,
): boolean {
  const name = teamName.trim().toUpperCase()
  const pass = password.trim().toUpperCase()
  const expected = TEAM_ACCESS_KEYS[name]
  return Boolean(expected) && expected.toUpperCase() === pass
}

/**
 * Fake test units — work with or without Firebase seed.
 * Team name is case-insensitive; password match is case-insensitive.
 */
export const TEST_ACCOUNTS = [
  {
    name: 'TEAM-TEST-1',
    password: 'TEST1-2026',
    label: 'Alpha QA cell',
    members: ['Aisha Verma', 'Rohan Mehta', 'Neha Kapoor', 'Kabir Shah'],
  },
  {
    name: 'TEAM-TEST-2',
    password: 'TEST2-2026',
    label: 'Bravo QA cell',
    members: ['Maya Iyer', 'Arjun Nair', 'Diya Banerjee', 'Vihaan Rao'],
  },
  {
    name: 'TEAM-TEST-3',
    password: 'TEST3-2026',
    label: 'Charlie QA cell',
    members: ['Sara Khan', 'Dev Patel', 'Ananya Joshi', 'Ishaan Malik'],
  },
  {
    name: 'TEAM-TEST-4',
    password: 'TEST4-2026',
    label: 'Delta QA cell',
    members: ['Zara Hussain', 'Reyansh Gupta', 'Kiara Das', 'Aarav Pillai'],
  },
  {
    name: 'TEAM-XATION',
    password: 'XAT-2026',
    label: 'Xation cell',
    members: [
      'Vennalla Polana',
      'Siri Polana',
      'Jyothi Kothinti',
      'Arjun Mahadev',
    ],
  },
] as const

/** Convenience aliases pointing at TEAM-TEST-1 */
export const TEST_TEAM_NAME = 'TEAM-TEST-1'
export const TEST_PASSWORD = 'TEST1-2026'

export function isTestAccount(teamName: string, password: string): boolean {
  const name = teamName.trim().toUpperCase()
  const pass = password.trim().toUpperCase()
  return TEST_ACCOUNTS.some(
    (a) => a.name === name && a.password.toUpperCase() === pass,
  )
}
