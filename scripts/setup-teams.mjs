/**
 * One-shot setup:
 * - Match roster → photos (placeholders for missing)
 * - Copy into public/teams/{slug}/
 * - Write src/data/teams.ts + scripts/teams.seed.json
 * - Create Firebase Auth users (client SDK; no service account needed)
 *
 * Run: node scripts/setup-teams.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { resolve, dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { config as loadEnv } from 'dotenv'
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
loadEnv({ path: resolve(root, '.env') })

const IMG_DIR = '/Users/alapan/Downloads/Images'
const ROSTER_PATH = resolve(
  root,
  '.context/attachments/AEJ9ch/pasted_text_2026-08-16_00-21-13.txt',
)

const PASSWORDS = {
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

/** Manual photo overrides when fuzzy match is wrong / shared. */
const PHOTO_OVERRIDES = {
  'TEAM-NEXUS|Ahwan Pradhan': 'ahwan pradhan.jpg',
  'TEAM-GRID|Ahwan Pradhan': 'ahwan pradhan.jpg', // same person listed twice — reuse
  'TEAM-SHIFT|Advika Jain': 'Advika Jaic.jpeg',
  'TEAM-NEXUS|Aditya Baran Singh':
    'SmartSelect_20260814_164248_Chrome - Aditya Baran Singh.jpg',
}

function slugify(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function teamEmail(slug) {
  return `${slug}@teams.mfb.internal`
}

function norm(s) {
  return s
    .toLowerCase()
    .replace(/\.(jpe?g|png|webp|gif)$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokens(s) {
  const stop = new Set([
    'img',
    'whatsapp',
    'image',
    'screenshot',
    'smartselect',
    'chrome',
    'wa',
    'agent',
    'at',
    'pm',
    'am',
  ])
  return norm(s)
    .split(' ')
    .filter((w) => w.length > 1 && !stop.has(w) && !/^\d+$/.test(w))
}

function parseRoster(text) {
  const teams = []
  let cur = null
  for (const line of text.split(/\n/)) {
    const t = line.trim()
    if (!t) continue
    if (t.startsWith('TEAM-')) {
      cur = { name: t, members: [] }
      teams.push(cur)
      continue
    }
    const m = t.match(/^(.+?)\s*→\s*(.+)$/)
    if (m && cur) {
      cur.members.push({
        realName: m[1].trim(),
        agentName: m[2].trim().replace(/^AGENT\s+/i, 'Agent '),
      })
    }
  }
  return teams
}

function score(person, file) {
  const pt = new Set(tokens(person.realName))
  const ft = tokens(file)
  if (!pt.size) return 0
  let hit = 0
  for (const t of ft) if (pt.has(t)) hit++
  let s = hit / pt.size
  const arr = [...pt]
  const last = arr.at(-1)
  const first = arr[0]
  if (last && ft.includes(last)) s += 0.4
  if (first && ft.includes(first)) s += 0.25
  if (norm(file).includes(norm(person.realName))) s += 1
  return s
}

function placeholderSvg(agentName, realName) {
  const initials = agentName
    .replace(/^Agent\s+/i, '')
    .slice(0, 2)
    .toUpperCase()
  const label = agentName.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const sub = realName.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1a1410"/>
      <stop offset="100%" stop-color="#0c0a08"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#g)"/>
  <rect x="24" y="24" width="552" height="752" fill="none" stroke="#c5a073" stroke-width="2" opacity="0.55"/>
  <text x="300" y="360" text-anchor="middle" fill="#c5a073" font-family="IBM Plex Mono, monospace" font-size="96" letter-spacing="8">${initials}</text>
  <text x="300" y="440" text-anchor="middle" fill="#e8dcc8" font-family="IBM Plex Mono, monospace" font-size="22" letter-spacing="2">${label}</text>
  <text x="300" y="480" text-anchor="middle" fill="#a88455" font-family="IBM Plex Mono, monospace" font-size="14" letter-spacing="1">${sub}</text>
  <text x="300" y="740" text-anchor="middle" fill="#a88455" font-family="IBM Plex Mono, monospace" font-size="12" letter-spacing="3" opacity="0.7">MFB · PHOTO PENDING</text>
</svg>
`
}

function matchPhotos(teams, files) {
  const assignments = new Map() // key team|real -> file
  const used = new Set()

  // overrides first — mark used except intentional shared photos
  const sharedOk = new Set(['ahwan pradhan.jpg'])
  for (const team of teams) {
    for (const mem of team.members) {
      const key = `${team.name}|${mem.realName}`
      const ov = PHOTO_OVERRIDES[key]
      if (ov && files.includes(ov)) {
        assignments.set(key, ov)
        if (!sharedOk.has(ov)) used.add(ov)
      }
    }
  }

  const cands = []
  for (const team of teams) {
    for (const mem of team.members) {
      const key = `${team.name}|${mem.realName}`
      if (assignments.has(key)) continue
      for (const f of files) {
        const s = score(mem, f)
        if (s >= 0.55) cands.push({ key, f, s })
      }
    }
  }
  cands.sort((a, b) => b.s - a.s)
  for (const c of cands) {
    if (assignments.has(c.key) || used.has(c.f)) continue
    // skip files already reserved by override as exclusive? allow if not in used
    assignments.set(c.key, c.f)
    used.add(c.f)
  }
  return assignments
}

function writeTeamsTs(teamsOut) {
  const body = teamsOut
    .map((t) => {
      const members = t.members
        .map(
          (m) =>
            `      { realName: ${JSON.stringify(m.realName)}, agentName: ${JSON.stringify(m.agentName)}, photo: ${JSON.stringify(m.photo)} },`,
        )
        .join('\n')
      return `  {
    id: ${JSON.stringify(t.id)},
    name: ${JSON.stringify(t.name)},
    slug: ${JSON.stringify(t.slug)},
    members: [
${members}
    ],
  },`
    })
    .join('\n')

  const src = `export interface TeamMember {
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

/** 19 investigation units — seeded from roster. */
export const TEAM_ROSTER: TeamProfile[] = [
${body}
]

export function findTeamByName(teamName: string): TeamProfile | undefined {
  const needle = teamName.trim().toUpperCase()
  return TEAM_ROSTER.find((t) => t.name.toUpperCase() === needle)
}

export function findTeamBySlug(slug: string): TeamProfile | undefined {
  return TEAM_ROSTER.find((t) => t.slug === slug)
}

/** Demo password for local UI work only (VITE_USE_DEMO_AUTH=true). */
export const DEMO_PASSWORD = 'TRACE-2026'
`
  writeFileSync(resolve(root, 'src/data/teams.ts'), src)
}

async function seedAuth(teamsOut) {
  const apiKey = process.env.VITE_FIREBASE_API_KEY
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID
  if (!apiKey || !projectId) {
    console.warn('Skipping Auth seed — missing Firebase env')
    return
  }

  const app = initializeApp({
    apiKey,
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId,
    storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.VITE_FIREBASE_APP_ID,
  })
  const auth = getAuth(app)

  for (const t of teamsOut) {
    const email = teamEmail(t.slug)
    const password = t.password
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: t.name })
      console.log(`Auth created: ${t.name} (${email})`)
      await signOut(auth)
    } catch (e) {
      const code = e?.code || ''
      if (code === 'auth/email-already-in-use') {
        try {
          const cred = await signInWithEmailAndPassword(auth, email, password)
          await updateProfile(cred.user, { displayName: t.name })
          console.log(`Auth exists (password ok): ${t.name}`)
          await signOut(auth)
        } catch (e2) {
          console.error(
            `Auth exists but password mismatch for ${t.name}:`,
            e2?.code || e2?.message,
          )
          console.error(
            '  → Fix in Firebase Console (delete user) or update password manually.',
          )
        }
      } else {
        console.error(`Auth failed ${t.name}:`, code || e?.message || e)
      }
    }
  }
}

async function main() {
  const roster = parseRoster(readFileSync(ROSTER_PATH, 'utf8'))
  const files = existsSync(IMG_DIR)
    ? readdirSync(IMG_DIR).filter((f) => {
        if (f.startsWith('.') || f.endsWith('.zip')) return false
        try {
          return statSync(join(IMG_DIR, f)).isFile()
        } catch {
          return false
        }
      })
    : []
  const assignments = matchPhotos(roster, files)

  const teamsOut = []
  const seedJson = []

  for (const team of roster) {
    const slug = slugify(team.name)
    const id = slug
    const password = PASSWORDS[team.name]
    if (!password) throw new Error(`No password for ${team.name}`)

    const outDir = resolve(root, 'public/teams', id)
    mkdirSync(outDir, { recursive: true })

    const members = []
    team.members.forEach((mem, i) => {
      const key = `${team.name}|${mem.realName}`
      const srcFile = assignments.get(key)
      const idx = i + 1
      let destName
      let placeholder = false

      if (srcFile) {
        const ext = extname(srcFile).toLowerCase() || '.jpg'
        destName = `member-${idx}${ext}`
        copyFileSync(join(IMG_DIR, srcFile), join(outDir, destName))
      } else {
        destName = `member-${idx}.svg`
        placeholder = true
        writeFileSync(
          join(outDir, destName),
          placeholderSvg(mem.agentName, mem.realName),
        )
      }

      const photo = `/teams/${id}/${destName}`
      members.push({
        realName: mem.realName,
        agentName: mem.agentName,
        photo,
        placeholder,
        source: srcFile || null,
      })
    })

    teamsOut.push({ id, name: team.name, slug, password, members })
    seedJson.push({
      id,
      name: team.name,
      password,
      members: members.map(({ realName, agentName, photo }) => ({
        realName,
        agentName,
        photo,
      })),
    })

    const missing = members.filter((m) => m.placeholder).map((m) => m.realName)
    console.log(
      `${team.name}: ${members.length} agents` +
        (missing.length ? ` (placeholders: ${missing.join(', ')})` : ''),
    )
  }

  writeTeamsTs(
    teamsOut.map(({ id, name, slug, members }) => ({
      id,
      name,
      slug,
      members: members.map(({ realName, agentName, photo }) => ({
        realName,
        agentName,
        photo,
      })),
    })),
  )
  writeFileSync(
    resolve(root, 'scripts/teams.seed.json'),
    JSON.stringify(seedJson, null, 2) + '\n',
  )
  console.log('\nWrote src/data/teams.ts and scripts/teams.seed.json')

  console.log('\nSeeding Firebase Auth…')
  await seedAuth(teamsOut)
  console.log('\nDone.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
