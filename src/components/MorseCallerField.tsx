import { useState, type FormEvent } from 'react'
import {
  MORSE_CALLER_ACCEPTED,
  MORSE_CALLER_FILE_ID,
  MORSE_CALLER_NAME,
  normalizeMorseCallerName,
} from '../data/investigation'
import { SUSPECT_STATEMENTS_FILE_ID } from '../data/suspectStatements'
import { useInvestigation } from '../context/InvestigationContext'
import { TaskPanel } from './TaskPanel'

/**
 * Crisis 2 (crisis_call) only — identify who sent the corrupted Morse call.
 * Correct answer is Ramanand Vishwakarma (intentional red herring).
 * Success unlocks MORSE_CALLER + SUSPECT_STATEMENTS dossier.
 * Mount only inside Crisis 2 panels (Forensics + Search Terminal) next to AUD-SUS-01.
 */
export function MorseCallerField({
  bare = false,
}: {
  /** Skip TaskPanel when a parent section already collapses on completion. */
  bare?: boolean
} = {}) {
  const { hasCrisis, markDecrypted, addDiscoveredKey, team } =
    useInvestigation()
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  const crisisActive = hasCrisis('crisis_call')
  const cleared =
    team.decryptedFiles.includes(MORSE_CALLER_FILE_ID) ||
    team.decryptedFiles.includes(SUSPECT_STATEMENTS_FILE_ID) ||
    team.discoveredKeys.some(
      (k) =>
        k === MORSE_CALLER_FILE_ID ||
        normalizeMorseCallerName(k) ===
          normalizeMorseCallerName(MORSE_CALLER_NAME),
    )

  if (!crisisActive) return null

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!crisisActive || cleared) return
    const normalized = normalizeMorseCallerName(value)
    const ok = MORSE_CALLER_ACCEPTED.some(
      (a) => normalizeMorseCallerName(a) === normalized,
    )
    if (!ok) {
      setMsg('INVALID — caller identity not accepted.')
      return
    }
    setMsg(null)
    await markDecrypted(
      [MORSE_CALLER_FILE_ID, SUSPECT_STATEMENTS_FILE_ID],
      [MORSE_CALLER_FILE_ID, MORSE_CALLER_NAME, SUSPECT_STATEMENTS_FILE_ID],
    )
    await addDiscoveredKey(MORSE_CALLER_NAME)
  }

  const body = (
    <div className="morse-caller">
      <p className="hint">
        Identify the person who sent the corrupted Morse crisis call
        (AUD-SUS-01). Decode the signal first, then enter the recovered caller
        name.
      </p>
      {cleared ? (
        <p className="tag tag--ok">
          CALLER IDENTITY RECOVERED · {MORSE_CALLER_NAME} — MFB — SUSPECT
          STATEMENTS unlocked below / on Search Terminal, Forensics, and
          Communications
        </p>
      ) : (
        <form className="decrypt-form" onSubmit={(e) => void onSubmit(e)}>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter recovered caller identity"
            className="mono"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn">
            VALIDATE CALLER IDENTITY
          </button>
          {msg ? <p className="hint">{msg}</p> : null}
        </form>
      )}
    </div>
  )

  if (bare) return body

  return (
    <TaskPanel
      title="MORSE CALL · SENDER IDENTITY"
      done={cleared}
      summary={`${MORSE_CALLER_NAME} recovered — expand if needed`}
    >
      {body}
    </TaskPanel>
  )
}
