/**
 * Seeds Firebase Auth users + Firestore team docs for the 19 units.
 *
 * Setup:
 * 1. Copy scripts/teams.seed.example.json → scripts/teams.seed.json
 * 2. Fill team names, passwords, member real names, photo paths
 * 3. Put serviceAccountKey.json in repo root (gitignored)
 * 4. Enable Email/Password in Firebase Console → Authentication
 * 5. Create Firestore database
 * 6. npm run seed:teams
 */
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { config as loadEnv } from 'dotenv'
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

loadEnv({ path: resolve(root, '.env') })
loadEnv({ path: resolve(root, '.env.local') })

const CODE_WORDS = [
  'Nightwire',
  'Cipher',
  'Shadowfox',
  'Ironveil',
  'Ghostline',
  'Ravenlock',
  'Silentaxe',
  'Coldsignal',
  'Blacktrace',
  'Redvector',
  'Nullpoint',
  'Ashprotocol',
  'Voxknife',
  'Glasshound',
  'Stormarchive',
  'Quietblade',
  'Darkrelay',
  'Pulseforge',
  'Obsidian',
  'Wraithcode',
  'Falconet',
  'Mirage',
  'Lockstep',
  'Hexrail',
  'Specter',
  'Driftnet',
  'Coppermask',
  'Voidmark',
  'Signalburn',
  'Frostbyte',
]

function hashName(input) {
  const buf = createHash('sha256').update(input.toLowerCase()).digest()
  return buf.readUInt32BE(0)
}

function makeAgentNames(realNames) {
  const used = new Set()
  return realNames.map((name) => {
    let i = 0
    let agent
    do {
      const word = CODE_WORDS[(hashName(name) + i) % CODE_WORDS.length]
      agent = `Agent ${word}`
      i++
    } while (used.has(agent))
    used.add(agent)
    return agent
  })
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

function main() {
  const seedPath = resolve(root, 'scripts/teams.seed.json')
  if (!existsSync(seedPath)) {
    console.error(
      'Missing scripts/teams.seed.json — copy from scripts/teams.seed.example.json',
    )
    process.exit(1)
  }

  const credPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    resolve(root, 'serviceAccountKey.json')
  if (!existsSync(credPath)) {
    console.error(
      `Missing service account key at ${credPath}\n` +
        'Download from Firebase Console → Project settings → Service accounts.',
    )
    process.exit(1)
  }

  const teams = JSON.parse(readFileSync(seedPath, 'utf8'))
  if (!Array.isArray(teams) || teams.length === 0) {
    console.error('teams.seed.json must be a non-empty array')
    process.exit(1)
  }

  if (!getApps().length) {
    initializeApp({
      credential: cert(JSON.parse(readFileSync(credPath, 'utf8'))),
    })
  }

  const auth = getAuth()
  const db = getFirestore()

  ;(async () => {
    for (const team of teams) {
      const name = String(team.name || '').trim()
      const password = String(team.password || '')
      const id = String(team.id || slugify(name))
      const slug = slugify(name) || id
      const membersIn = Array.isArray(team.members) ? team.members : []

      if (!name || !password) {
        console.warn(`Skipping ${id}: need name + password`)
        continue
      }
      if (password.length < 6) {
        console.warn(`Skipping ${name}: password must be at least 6 chars`)
        continue
      }

      const realNames = membersIn.map((m) => String(m.realName || '').trim())
      const agentNames = makeAgentNames(realNames)
      const members = membersIn.map((m, i) => ({
        realName: realNames[i] || `Member ${i + 1}`,
        agentName: agentNames[i],
        photo: String(m.photo || `/teams/${id}/member-${i + 1}.jpg`),
      }))

      const email = teamEmail(slug)
      let user
      try {
        user = await auth.getUserByEmail(email)
        await auth.updateUser(user.uid, { password, displayName: name })
        console.log(`Updated auth user ${email}`)
      } catch {
        user = await auth.createUser({
          email,
          password,
          displayName: name,
          emailVerified: true,
        })
        console.log(`Created auth user ${email}`)
      }

      await db.collection('teams').doc(slug).set(
        {
          id,
          name,
          slug,
          uid: user.uid,
          members,
          updatedAt: new Date().toISOString(),
        },
        { merge: true },
      )
      console.log(`Wrote Firestore teams/${slug} (${members.length} agents)`)
    }

    console.log('\nDone. Enable Email/Password auth if you have not already.')
  })().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}

main()
