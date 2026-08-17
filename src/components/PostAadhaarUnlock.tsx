import { useState, type FormEvent } from 'react'
import {
  ADITYA_JOURNAL_B64,
  ADITYA_JOURNAL_ENC_NAME,
  ADITYA_JOURNAL_FILE_ID,
  ADITYA_JOURNAL_KEYS,
  ADITYA_JOURNAL_PLAIN,
  DECRYPT_TARGETS,
  VICTIM_LAPTOP_PORTAL_URL,
} from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'
import { tryDecrypt } from '../lib/investigationEngine'
import { VictimLaptopPortalControl } from './VictimLaptopPortalControl'
import { TaskPanel } from './TaskPanel'

/**
 * Post–AADHAAR_GATE recovery panel: Base64 journal → ADITYA_JOURNAL.enc decrypt →
 * victim laptop portal (live only after journal decrypt).
 * Morse / caller identity lives only on Crisis 2 desks (Forensics + Search Terminal).
 * Shown on Search Terminal and Forensics after the 12-digit gate clears.
 */
export function PostAadhaarUnlock() {
  const { markDecrypted, addDiscoveredKey, team } = useInvestigation()
  const [journalKey, setJournalKey] = useState('')
  const [journalMsg, setJournalMsg] = useState<string | null>(null)

  const journalOpen = team.decryptedFiles.includes(ADITYA_JOURNAL_FILE_ID)

  async function onDecryptJournal(e: FormEvent) {
    e.preventDefault()
    const target = DECRYPT_TARGETS.ADITYA_JOURNAL
    const result = tryDecrypt(
      ADITYA_JOURNAL_FILE_ID,
      journalKey,
      target.correctKey,
      undefined,
      target.acceptedKeys ?? ADITYA_JOURNAL_KEYS,
    )
    setJournalMsg(result.message)
    if (!result.ok) return
    await markDecrypted(ADITYA_JOURNAL_FILE_ID, [ADITYA_JOURNAL_PLAIN])
    await addDiscoveredKey(ADITYA_JOURNAL_PLAIN)
    setJournalMsg(null)
  }

  return (
    <TaskPanel
      title="DEVICE RECOVERY · POST-EXTRACT"
      done={journalOpen}
      summary="Journal open · laptop portal available — expand to review"
    >
    <div className="post-aadhaar">
      <p className="tag tag--ok">
        PRIMARY EXTRACT KEY ACCEPTED — device recovery panel open on Search
        Terminal and Forensics / CCTV Desk
      </p>
      <p className="hint" style={{ marginTop: 10 }}>
        Cross-index recovered a secondary archive token from the identity packet
        — still actionable on the Search Terminal query desk. Review the encoded
        journal extracts below. Device portal stays sealed until the journal
        container opens.
      </p>

      <div className="post-aadhaar__block" style={{ marginTop: 16 }}>
        <div className="block-label">
          ENCODED FIELD · DEVICE JOURNAL FRAGMENT
        </div>
        <p className="tag tag--warn" style={{ marginBottom: 8 }}>
          PACKET CORRUPTED — BASE64 ENCODING DETECTED
        </p>
        <pre className="search-result__sub mono" style={{ marginBottom: 10 }}>
          {ADITYA_JOURNAL_B64}
        </pre>
        <p className="hint">
          Decode the corrupted field offline. The recovered plaintext is the
          unit key for <strong>{ADITYA_JOURNAL_ENC_NAME}</strong> below.
        </p>
      </div>

      <div className="post-aadhaar__block" style={{ marginTop: 18 }}>
        <div className="block-label">
          ENCRYPTED CONTAINER · {ADITYA_JOURNAL_ENC_NAME}
        </div>
        {!journalOpen ? (
          <>
            <form
              className="decrypt-form"
              onSubmit={(e) => void onDecryptJournal(e)}
            >
              <input
                value={journalKey}
                onChange={(e) => setJournalKey(e.target.value)}
                placeholder="Enter recovered decode key"
                className="mono"
                autoComplete="off"
                spellCheck={false}
              />
              <button type="submit" className="btn">
                DECRYPT JOURNAL CONTAINER
              </button>
            </form>
            {journalMsg ? <p className="hint">{journalMsg}</p> : null}
          </>
        ) : (
          <>
            <p className="tag tag--ok">
              JOURNAL EXTRACT OPEN — device portal unlocked below · continue
              follow-ups on Search Terminal
            </p>
            <p className="hint" style={{ marginTop: 8 }}>
              Soft lead: recovered laptop chat logs + query desk secondary token
              remain the active paths. No further container keys required for
              this extract.
            </p>
          </>
        )}
      </div>

      <div className="post-aadhaar__block" style={{ marginTop: 18 }}>
        <div className="block-label">RECOVERED DEVICE PORTAL · VICTIM LAPTOP</div>
        {!journalOpen ? (
          <>
            <p className="hint">
              Forensic session is linked but sealed. Decrypt{' '}
              <strong>{ADITYA_JOURNAL_ENC_NAME}</strong> above to release the
              live workstation link.
            </p>
            <VictimLaptopPortalControl
              label="OPEN VICTIM LAPTOP SESSION"
              lockedLabel="LOCKED · JOURNAL EXTRACT REQUIRED"
              style={{ marginTop: 8 }}
            />
          </>
        ) : (
          <>
            <p className="hint">
              Journal extract cleared the device seal. Open the recovered
              workstation to review chat logs and local activity.
            </p>
            <VictimLaptopPortalControl
              label="OPEN VICTIM LAPTOP SESSION"
              showWhenLocked={false}
              style={{ marginTop: 8 }}
            />
            <p className="hint" style={{ marginTop: 8 }}>
              Where to find it: this panel on Search Terminal and Forensics /
              CCTV Desk, Dashboard / Communications after Crisis 1, and Secure
              Portal once QR stage is granted. Direct URL:{' '}
              <span className="mono">{VICTIM_LAPTOP_PORTAL_URL}</span>
            </p>
          </>
        )}
      </div>
    </div>
    </TaskPanel>
  )
}
