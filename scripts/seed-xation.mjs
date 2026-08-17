/**
 * Create Firebase Auth user for TEAM-XATION (client SDK — no service account).
 * Run: node scripts/seed-xation.mjs
 */
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyAy5iK6hUMFb0LxB2cc8FbtYljVQC8UVqM',
  authDomain: 'digitaldoomsday.firebaseapp.com',
  projectId: 'digitaldoomsday',
  storageBucket: 'digitaldoomsday.firebasestorage.app',
  messagingSenderId: '5766076478',
  appId: '1:5766076478:web:724584e75f91c7ef7a196f',
}

const TEAM = {
  name: 'TEAM-XATION',
  slug: 'team-xation',
  email: 'team-xation@teams.mfb.internal',
  password: 'XAT-2026',
}

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)

try {
  const cred = await createUserWithEmailAndPassword(
    auth,
    TEAM.email,
    TEAM.password,
  )
  await updateProfile(cred.user, { displayName: TEAM.name })
  console.log(`Created Firebase Auth: ${TEAM.email}`)
  await signOut(auth)
} catch (e) {
  const code = e?.code || ''
  if (code === 'auth/email-already-in-use') {
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        TEAM.email,
        TEAM.password,
      )
      await updateProfile(cred.user, { displayName: TEAM.name })
      console.log(`Auth already exists — password OK: ${TEAM.email}`)
      await signOut(auth)
    } catch (e2) {
      console.error(
        'User exists but password mismatch. Delete user in Firebase Console Auth, then re-run.',
        e2?.code || e2?.message,
      )
      process.exit(1)
    }
  } else {
    console.error('Auth create failed:', code || e?.message || e)
    process.exit(1)
  }
}

console.log('\nLogin:')
console.log(`  Team:     ${TEAM.name}`)
console.log(`  Password: ${TEAM.password}`)
console.log(`  Email:    ${TEAM.email}`)
