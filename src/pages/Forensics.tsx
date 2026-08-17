import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { IdentityExtractGallery } from '../components/IdentityExtractGallery'
import { MorseCallerField } from '../components/MorseCallerField'
import { AdityaCallTranscript } from '../components/AdityaCallTranscript'
import { PostAadhaarUnlock } from '../components/PostAadhaarUnlock'
import { SuspectStatementsViewer } from '../components/SuspectStatementsViewer'
import { TaskPanel } from '../components/TaskPanel'
import { CASE, FORENSICS } from '../data/case'
import {
  AADHAAR_GATE_REGISTRY_ID,
  AADHAAR_GATE_REGISTRY_REQUIRED_MSG,
  CCTV_SLOTS,
  DECRYPT_TARGETS,
  IDENTITY_EXTRACT_KEYS,
  MORSE_CALLER_FILE_ID,
  MORSE_CALLER_NAME,
  hasReachedStage,
  normalizeMorseCallerName,
} from '../data/investigation'
import { SUSPECT_STATEMENTS_FILE_ID } from '../data/suspectStatements'
import { useInvestigation } from '../context/InvestigationContext'
import { tryDecrypt } from '../lib/investigationEngine'

export function Forensics() {
  const {
    isCctvUnlocked,
    effectiveStage,
    hasCrisis,
    advanceTo,
    markDecrypted,
    addDiscoveredKey,
    team,
    global,
  } = useInvestigation()
  const cctvReady =
    hasReachedStage(effectiveStage, 'cctv') ||
    team.decryptedFiles.includes('MFB_FINAL_ARCHIVE') ||
    hasCrisis('crisis_call') ||
    Object.keys(global.cctvMedia ?? {}).length > 0

  const media = global.cctvMedia ?? {}
  const cctv02Open = isCctvUnlocked('CCTV-02')
  const identityUnlocked =
    team.decryptedFiles.includes('DEVICE_ID_EXTRACT') ||
    team.decryptedFiles.includes('AEGIS_FIN_408')
  const aadhaarGateCleared =
    team.decryptedFiles.includes('AADHAAR_GATE') ||
    team.discoveredKeys.some(
      (k) => k.replace(/\D/g, '') === '836036530022',
    )
  const makarandRegistryHit = (team.registryHits ?? []).includes(
    AADHAAR_GATE_REGISTRY_ID,
  )
  const morseCleared =
    team.decryptedFiles.includes(MORSE_CALLER_FILE_ID) ||
    team.decryptedFiles.includes(SUSPECT_STATEMENTS_FILE_ID) ||
    team.discoveredKeys.some(
      (k) =>
        k === MORSE_CALLER_FILE_ID ||
        normalizeMorseCallerName(k) ===
          normalizeMorseCallerName(MORSE_CALLER_NAME),
    )

  const [idDecryptKey, setIdDecryptKey] = useState('')
  const [idDecryptMsg, setIdDecryptMsg] = useState<string | null>(null)
  const [aadhaarGateKey, setAadhaarGateKey] = useState('')
  const [aadhaarGateMsg, setAadhaarGateMsg] = useState<string | null>(null)

  async function onDecryptIdentity(e: FormEvent) {
    e.preventDefault()
    const target = DECRYPT_TARGETS.DEVICE_ID_EXTRACT
    const result = tryDecrypt(
      'DEVICE_ID_EXTRACT',
      idDecryptKey,
      target.correctKey,
      undefined,
      target.acceptedKeys ?? IDENTITY_EXTRACT_KEYS,
    )
    setIdDecryptMsg(result.message)
    if (!result.ok) return
    await markDecrypted('DEVICE_ID_EXTRACT', [target.correctKey])
    await addDiscoveredKey(target.correctKey)
    if (target.advancesTo) await advanceTo(target.advancesTo)
  }

  async function onSubmitAadhaarGate(e: FormEvent) {
    e.preventDefault()
    const target = DECRYPT_TARGETS.AADHAAR_GATE
    const digits = aadhaarGateKey.replace(/\D/g, '')
    if (digits.length !== 12) {
      setAadhaarGateMsg('INVALID KEY — enter a 12-digit extract key.')
      return
    }
    const result = tryDecrypt(
      'AADHAAR_GATE',
      aadhaarGateKey,
      target.correctKey,
      undefined,
      target.acceptedKeys,
    )
    if (!result.ok) {
      setAadhaarGateMsg('INVALID KEY — extract key not accepted.')
      return
    }
    if (!makarandRegistryHit) {
      setAadhaarGateMsg(AADHAAR_GATE_REGISTRY_REQUIRED_MSG)
      return
    }
    setAadhaarGateMsg(null)
    await markDecrypted('AADHAAR_GATE', [target.correctKey])
    await addDiscoveredKey(target.correctKey)
    if (target.advancesTo) await advanceTo(target.advancesTo)
  }

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Forensics / CCTV Desk</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Forensics
          </p>
        </div>
        <div className="page__head-meta">{FORENSICS.length} examinations</div>
      </div>

      <section className="win">
        <div className="win__title">Lab queue / findings</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Examination</th>
                <th>Status</th>
                <th>Analyst</th>
                <th>Finding</th>
              </tr>
            </thead>
            <tbody>
              {FORENSICS.map((f) => (
                <tr key={f.id}>
                  <td className="mono">{f.id}</td>
                  <td>{f.title}</td>
                  <td>
                    <span
                      className={
                        f.status === 'Complete' ? 'tag tag--ok' : 'tag tag--mid'
                      }
                    >
                      {f.status}
                    </span>
                  </td>
                  <td>{f.analyst}</td>
                  <td>{f.finding}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <TaskPanel
        className="forensics-task"
        title="CCTV evidence archive"
        done={identityUnlocked}
        summary="Identity extract unlocked — expand to rewatch segments"
      >
        {!cctvReady ? (
          <pre className="search-result__sub">
            ACCESS DENIED
            CCTV archive not yet released for this investigation stage.
          </pre>
        ) : (
          <div className="cctv-gallery">
            {CCTV_SLOTS.map((slot) => {
              const open = isCctvUnlocked(slot.id)
              const asset = media[slot.id]
              const videoSrc = asset?.url ?? slot.placeholderSrc
              return (
                <article
                  key={slot.id}
                  className={`cctv-card${open ? '' : ' is-locked'}${
                    slot.id === 'CCTV-02' && open ? ' cctv-card--focus' : ''
                  }`}
                >
                  <header>
                    <p className="mono">{slot.id}</p>
                    <h3>{slot.title}</h3>
                    <p className="hint">
                      {slot.subject}
                      {slot.timestamp ? ` · ${slot.timestamp}` : ''}
                    </p>
                  </header>
                  {!open ? (
                    <p className="tag">LOCKED</p>
                  ) : (
                    <>
                      <div className="cctv-player">
                        <video
                          src={videoSrc}
                          controls
                          preload="metadata"
                          playsInline
                        />
                      </div>
                      <p className="mono hint">
                        {asset
                          ? asset.fileName
                          : `${slot.id}.mp4 · recovered segment`}
                      </p>
                      <p className="hint">{slot.description}</p>
                      {slot.id === 'CCTV-02' ? (
                        <p className="hint cctv-meta-hint">
                          Analyst note: inspect native file metadata (Creator
                          Tool) on recovered segments.
                        </p>
                      ) : null}
                    </>
                  )}
                </article>
              )
            })}
          </div>
        )}
        <div className="login-form__actions" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => void advanceTo('cctv')}
          >
            Mark CCTV desk reviewed
          </button>
        </div>
      </TaskPanel>

      {cctv02Open ? (
        <>
          <TaskPanel
            className="forensics-task"
            title="DEVICE IDENTITY CONTAINER · DEVICE_ID_EXTRACT.enc"
            done={aadhaarGateCleared}
            summary="Extract key accepted — expand to revisit packets"
          >
            <p className="hint">
              Encrypted identity extract linked to CCTV facility egress footage.
              Unit key is recovered from the segment&apos;s native file
              properties — not from the financial archive path.
            </p>
            {!identityUnlocked ? (
              <form
                className="decrypt-form"
                onSubmit={(e) => void onDecryptIdentity(e)}
              >
                <div className="block-label">
                  Enter recovered subject-ref / metadata token
                </div>
                <input
                  value={idDecryptKey}
                  onChange={(e) => setIdDecryptKey(e.target.value)}
                  placeholder="Enter recovered metadata token"
                  className="mono"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button type="submit" className="btn">
                  DECRYPT IDENTITY EXTRACT
                </button>
                {idDecryptMsg ? <p className="hint">{idDecryptMsg}</p> : null}
              </form>
            ) : (
              <>
                <p className="tag tag--ok">
                  IDENTITY EXTRACT OPEN — packets below · also on Search
                  Terminal. Cross-check subjects in Civilian Registry next.
                </p>
                <IdentityExtractGallery
                  evidenceMedia={global.evidenceMedia}
                  hint="Cross-check extract subjects in the Civilian Registry, then enter the primary 12-digit key on the extract form below — do not search that number in the terminal. A secondary archive token becomes searchable only after the gate clears."
                />
                {!aadhaarGateCleared ? (
                  <form
                    className="decrypt-form"
                    onSubmit={(e) => void onSubmitAadhaarGate(e)}
                  >
                    <div className="block-label">
                      PRIMARY EXTRACT · enter 12-digit key
                    </div>
                    {!makarandRegistryHit ? (
                      <p className="hint">
                        Subject cross-reference pending — open the{' '}
                        <Link to="/registry">Civilian Registry</Link> and verify
                        identity-packet subjects before this key will validate.
                      </p>
                    ) : null}
                    <input
                      value={aadhaarGateKey}
                      onChange={(e) => setAadhaarGateKey(e.target.value)}
                      placeholder="Enter 12-digit key"
                      className="mono"
                      autoComplete="off"
                      spellCheck={false}
                      inputMode="numeric"
                    />
                    <button type="submit" className="btn">
                      VALIDATE EXTRACT KEY
                    </button>
                    {aadhaarGateMsg ? (
                      <p className="hint">{aadhaarGateMsg}</p>
                    ) : null}
                  </form>
                ) : null}
                <div className="login-form__actions" style={{ marginTop: 12 }}>
                  <Link className="btn btn--secondary" to="/search">
                    OPEN SEARCH TERMINAL
                  </Link>
                </div>
              </>
            )}
          </TaskPanel>
          {aadhaarGateCleared ? <PostAadhaarUnlock /> : null}
        </>
      ) : null}

      {hasCrisis('crisis_call') ? (
        <TaskPanel
          className="forensics-task"
          title="FORENSIC AUDIO · Suspicious call"
          done={morseCleared}
          summary={`${MORSE_CALLER_NAME} recovered — expand to replay audio`}
        >
          <table className="data data--compact">
            <tbody>
              <tr>
                <th>Evidence ID</th>
                <td className="mono">AUD-SUS-01</td>
              </tr>
              <tr>
                <th>Timestamp</th>
                <td className="mono">2026-08-17 · recovered</td>
              </tr>
              <tr>
                <th>Source</th>
                <td>UNKNOWN</td>
              </tr>
              <tr>
                <th>Status</th>
                <td>PARTIALLY RECOVERED / FORENSIC AUDIO</td>
              </tr>
            </tbody>
          </table>
          <audio
            controls
            style={{ width: '100%', marginTop: 12 }}
            src={
              global.evidenceMedia?.['AUD-SUS-01']?.url ??
              '/audio/AUD-SUS-01-partial.wav'
            }
            preload="metadata"
          >
            <track kind="captions" />
          </audio>
          <p className="hint" style={{ marginTop: 10 }}>
            Recovered call fragment is heavily corrupted. Signal appears
            encoded as Morse — decode before assuming content. Enter the
            recovered sender identity in the form below (same card). Also
            available on Search Terminal Crisis Audio.
          </p>
          <MorseCallerField bare />
        </TaskPanel>
      ) : null}

      <AdityaCallTranscript />

      <SuspectStatementsViewer />

      {hasCrisis('crisis_laptop') &&
      (global.evidenceMedia?.['WA-EXPORT'] ||
        global.evidenceMedia?.['CDR-EXPORT']) ? (
        <TaskPanel
          className="forensics-task"
          title="DEVICE EXTRACT ATTACHMENTS"
          done
          summary="WA / CDR exports available — expand to open"
        >
          {global.evidenceMedia?.['WA-EXPORT'] ? (
            <div style={{ marginBottom: 12 }}>
              <div className="block-label">WhatsApp / chat export</div>
              <a
                className="btn btn--secondary"
                href={global.evidenceMedia['WA-EXPORT'].url}
                target="_blank"
                rel="noreferrer"
              >
                Open WA export
              </a>
            </div>
          ) : null}
          {global.evidenceMedia?.['CDR-EXPORT'] ? (
            <div>
              <div className="block-label">Call log / CDR export</div>
              <a
                className="btn btn--secondary"
                href={global.evidenceMedia['CDR-EXPORT'].url}
                target="_blank"
                rel="noreferrer"
              >
                Open CDR export
              </a>
            </div>
          ) : null}
        </TaskPanel>
      ) : null}
    </div>
  )
}
