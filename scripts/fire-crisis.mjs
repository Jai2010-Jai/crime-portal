/**
 * Live-event crisis broadcast WITHOUT redeploying Netlify.
 * Usage:
 *   node scripts/fire-crisis.mjs crisis_laptop
 *   node scripts/fire-crisis.mjs crisis_call
 *   node scripts/fire-crisis.mjs crisis_smartwatch
 *   node scripts/fire-crisis.mjs crisis_aditya_call
 */
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore'

const CRISIS_DEFS = {
  crisis_laptop: {
    id: 'crisis_laptop',
    code: 'CRISIS-01',
    title: 'VICTIM DEVICE RECOVERED',
    headline: 'MFB CRISIS UPDATE',
    body: "Investigators have recovered Aditya Pokuri's laptop. A forensic extraction has been completed. Open the victim laptop workstation to interrogate WhatsApp and call history.",
    actionLabel: 'OPEN VICTIM LAPTOP',
  },
  crisis_call: {
    id: 'crisis_call',
    code: 'CRISIS-02',
    title: 'NEW EVIDENCE RECOVERED',
    headline: 'MFB CRISIS UPDATE',
    body: 'Police have recovered a suspicious call recording from an unidentified source. Forensic audio desk reports a heavily corrupted / partial recovery — clear speech is not immediately available. Open Forensics / CCTV Desk or Search Terminal — the Morse audio (AUD-SUS-01) and sender identity form appear together on both desks. Decode the Morse payload, then enter the recovered caller name.',
    actionUrl: '/forensics',
    actionLabel: 'OPEN FORENSICS · SENDER IDENTITY',
    secondaryActionUrl: '/search',
    secondaryActionLabel: 'OPEN SEARCH TERMINAL · SENDER IDENTITY',
  },
  crisis_smartwatch: {
    id: 'crisis_smartwatch',
    code: 'CRISIS-03',
    title: "VICTIM'S SMARTWATCH RECOVERED",
    headline: 'MFB CRISIS UPDATE',
    body: "Forensic analysis of the recovered device has established the victim's final physiological activity. ESTIMATED TIME OF DEATH: 19:47:12. Log the marker on Search Terminal / timeline.",
    actionUrl: '/search',
    actionLabel: 'OPEN SEARCH TERMINAL',
  },
  crisis_aditya_call: {
    id: 'crisis_aditya_call',
    code: 'CRISIS-04',
    title: 'PARTIAL CALL TRANSCRIPT RECOVERED',
    headline: 'MFB CRISIS UPDATE',
    body: "A secondary channel extract has recovered a partial call involving the victim. Only one audio track is recoverable — the second party's track is missing or corrupted. Review the forensic transcript on the Crisis Feed and Forensics / Communications desks.",
    actionUrl: '/forensics',
    actionLabel: 'OPEN FORENSIC TRANSCRIPT',
  },
}

function stripUndefinedDeep(value) {
  if (value === undefined) return value
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(stripUndefinedDeep)
  const out = {}
  for (const [k, v] of Object.entries(value)) {
    if (v === undefined) continue
    out[k] = stripUndefinedDeep(v)
  }
  return out
}

const id = process.argv[2]
const def = CRISIS_DEFS[id]
if (!def) {
  console.error('Usage: node scripts/fire-crisis.mjs <crisis_id>')
  console.error('Ids:', Object.keys(CRISIS_DEFS).join(', '))
  process.exit(1)
}

const app = initializeApp({
  apiKey: 'AIzaSyAy5iK6hUMFb0LxB2cc8FbtYljVQC8UVqM',
  authDomain: 'digitaldoomsday.firebaseapp.com',
  projectId: 'digitaldoomsday',
  storageBucket: 'digitaldoomsday.firebasestorage.app',
  messagingSenderId: '5766076478',
  appId: '1:5766076478:web:724584e75f91c7ef7a196f',
})
const ref = doc(getFirestore(app), 'investigation', 'global')
const snap = await getDoc(ref)
const prev = snap.exists() ? snap.data() : {}
const now = new Date().toISOString()
const crisis = stripUndefinedDeep({
  id: def.id,
  code: def.code,
  title: def.title,
  headline: def.headline,
  body: def.body,
  triggeredAt: now,
  broadcastId: `${def.id}-${Date.now()}`,
  dismissedBy: [],
  actionUrl: def.actionUrl,
  actionLabel: def.actionLabel,
  secondaryActionUrl: def.secondaryActionUrl,
  secondaryActionLabel: def.secondaryActionLabel,
})

const activeCrises = [
  ...((prev.activeCrises || []).filter((c) => c.id !== def.id)),
  crisis,
]
const crisisHistory = [...(prev.crisisHistory || []), crisis]

const next = stripUndefinedDeep({
  ...prev,
  status: 'active',
  crisisSeq: (prev.crisisSeq || 0) + 1,
  activeCrises,
  crisisHistory,
  endgamePhase: 'idle',
  lastTransmissionAt: null,
  endgameStartedAt: null,
  endgameResolvedAt: null,
  endgameCompletedAt: null,
  updatedAt: now,
})

await setDoc(ref, next, { merge: true })
console.log(`BROADCAST LIVE · ${def.code} · ${crisis.broadcastId}`)
console.log(`crisisSeq=${next.crisisSeq} endgamePhase=idle`)
