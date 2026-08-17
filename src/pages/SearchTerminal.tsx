import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { IdentityExtractGallery } from '../components/IdentityExtractGallery'
import { MorseCallerField } from '../components/MorseCallerField'
import { PostAadhaarUnlock } from '../components/PostAadhaarUnlock'
import { SuspectStatementsViewer } from '../components/SuspectStatementsViewer'
import { TaskPanel } from '../components/TaskPanel'
import {
  AADHAAR_GATE_REGISTRY_ID,
  AADHAAR_GATE_REGISTRY_REQUIRED_MSG,
  BANK_TRANSACTIONS,
  CCTV_SLOTS,
  DECRYPT_TARGETS,
  FINAL_ARCHIVE_KEYS,
  IDENTITY_EXTRACT_KEYS,
  MORSE_CALLER_FILE_ID,
  MORSE_CALLER_NAME,
  STAGE_META,
  normalizeMorseCallerName,
} from '../data/investigation'
import { SUSPECT_STATEMENTS_FILE_ID } from '../data/suspectStatements'
import { useInvestigation } from '../context/InvestigationContext'
import { tryDecrypt } from '../lib/investigationEngine'
import type { SearchOutcome } from '../lib/investigationEngine'

function TransactionTable() {
  return (
    <div className="tx-block">
      <div className="block-label">ICICI BANK · TRANSACTION EXTRACT</div>
      <p className="tag tag--warn" style={{ marginBottom: 10 }}>
        PACKET PARTIALLY CORRUPTED — BASE64 FRAGMENTS IN FLAGGED ROW
      </p>
      <table className="grid">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          {BANK_TRANSACTIONS.map((tx) => (
            <tr key={tx.reference} className={tx.flagged ? 'is-flagged' : ''}>
              <td className="mono">{tx.date}</td>
              <td className={tx.corrupted ? 'mono' : undefined}>
                {tx.corrupted ? (
                  <>
                    <span className="tag tag--warn">B64</span> {tx.description}
                  </>
                ) : (
                  tx.description
                )}
              </td>
              <td className="mono">{tx.amount}</td>
              <td className="mono">
                {tx.corrupted ? (
                  <>
                    <span className="tag tag--warn">B64</span> {tx.reference}
                  </>
                ) : (
                  tx.reference
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">
        Decode the corrupted Base64 fields. The recovered reference is the unit
        key for <strong>MFB_FINAL_ARCHIVE.enc</strong> below — that archive
        releases CCTV. No further searches required.
      </p>
    </div>
  )
}

export function SearchTerminal() {
  const {
    search,
    effectiveStage,
    advanceTo,
    markDecrypted,
    addDiscoveredKey,
    unlockCctvFromFinalArchive,
    team,
    casePaused,
    isCctvUnlocked,
    hasCrisis,
    global,
  } = useInvestigation()
  const [query, setQuery] = useState('')
  const [outcome, setOutcome] = useState<SearchOutcome | null>(null)
  const [busy, setBusy] = useState(false)
  const [decryptKey, setDecryptKey] = useState('')
  const [decryptMsg, setDecryptMsg] = useState<string | null>(null)
  const [finalKeys, setFinalKeys] = useState('')
  const [idExtractKey, setIdExtractKey] = useState('')
  const [idExtractMsg, setIdExtractMsg] = useState<string | null>(null)
  const [aadhaarGateKey, setAadhaarGateKey] = useState('')
  const [aadhaarGateMsg, setAadhaarGateMsg] = useState<string | null>(null)

  const meta = STAGE_META[effectiveStage]
  const bankUnlocked = team.unlockedSearchIds.includes('SR-BANK')
  const archiveOpen = team.decryptedFiles.includes('MFB_FINAL_ARCHIVE')
  const cctv02Open = isCctvUnlocked('CCTV-02')
  const identityExtractOpen =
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

  const showTransactions =
    (outcome?.kind === 'hit' &&
      (outcome.record?.payload === 'transactions' ||
        outcome.record?.id === 'SR-BANK' ||
        outcome.record?.kind === 'bank')) ||
    (bankUnlocked &&
      outcome?.kind === 'hit' &&
      normalizeLoose(outcome.query).includes('ICICI'))

  const showDecrypt =
    outcome?.kind === 'hit' &&
    (outcome.record?.payload === 'decrypt:AEGIS_FIN_408' ||
      outcome.record?.id === 'SR-AEGIS-REF') &&
    !team.decryptedFiles.includes('AEGIS_FIN_408')

  const showIdentityFromOutcome =
    identityExtractOpen &&
    outcome?.kind === 'hit' &&
    (outcome.record?.kind === 'identity' ||
      outcome.record?.id === 'SR-AEGIS-REF' ||
      outcome.record?.id === 'SR-DECRYPT-AEGIS' ||
      outcome.record?.id === 'SR-DECRYPT-ID')

  const showQr =
    outcome?.kind === 'hit' &&
    (outcome.record?.payload === 'qr' || outcome.record?.payload === 'portal')

  const showCctvRelease =
    archiveOpen &&
    (outcome?.record?.id === 'SR-FINAL' ||
      outcome?.record?.kind === 'final' ||
      outcome?.query === 'MFB_FINAL_ARCHIVE')

  const history = useMemo(
    () => team.unlockedSearchIds.slice().reverse(),
    [team.unlockedSearchIds],
  )

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (casePaused) {
      setOutcome({
        kind: 'denied',
        query,
        message: 'CASE PAUSED',
        subMessage: 'Investigation temporarily suspended by MFB command.',
      })
      return
    }
    setBusy(true)
    setDecryptMsg(null)
    try {
      const result = await search(query)
      setOutcome(result)
      if (result.advancesTo) await advanceTo(result.advancesTo)
    } finally {
      setBusy(false)
    }
  }

  async function onDecryptAegis(e: FormEvent) {
    e.preventDefault()
    const target = DECRYPT_TARGETS.AEGIS_FIN_408
    const result = tryDecrypt('AEGIS_FIN_408', decryptKey, target.correctKey)
    setDecryptMsg(result.message)
    if (!result.ok) return
    await markDecrypted('AEGIS_FIN_408', [target.correctKey])
    await addDiscoveredKey(target.correctKey)
    if (target.advancesTo) await advanceTo(target.advancesTo)
    setOutcome({
      kind: 'hit',
      query: target.correctKey,
      message: target.successTitle,
      subMessage: target.content[0],
      record: {
        id: 'SR-DECRYPT-AEGIS',
        keywords: [],
        requiredStage: 'encrypted',
        kind: 'identity',
        title: target.successTitle,
        classification: 'RESTRICTED',
        status: 'EXTRACTED',
        summary: target.content.join(' '),
        detail: target.content,
      },
    })
  }

  async function onDecryptIdentityExtract(e: FormEvent) {
    e.preventDefault()
    const target = DECRYPT_TARGETS.DEVICE_ID_EXTRACT
    const result = tryDecrypt(
      'DEVICE_ID_EXTRACT',
      idExtractKey,
      target.correctKey,
      undefined,
      target.acceptedKeys ?? IDENTITY_EXTRACT_KEYS,
    )
    setIdExtractMsg(result.message)
    if (!result.ok) return
    await markDecrypted('DEVICE_ID_EXTRACT', [target.correctKey])
    await addDiscoveredKey(target.correctKey)
    if (target.advancesTo) await advanceTo(target.advancesTo)
    setOutcome({
      kind: 'hit',
      query: target.correctKey,
      message: target.successTitle,
      subMessage: target.content[0],
      record: {
        id: 'SR-DECRYPT-ID',
        keywords: [],
        requiredStage: 'identity',
        kind: 'identity',
        title: target.successTitle,
        classification: 'RESTRICTED',
        status: 'EXTRACTED',
        summary: target.content.join(' '),
        detail: target.content,
      },
    })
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

  async function onDecryptFinal(e: FormEvent) {
    e.preventDefault()
    const target = DECRYPT_TARGETS.MFB_FINAL_ARCHIVE
    const result = tryDecrypt(
      'MFB_FINAL_ARCHIVE',
      finalKeys,
      target.correctKey,
      FINAL_ARCHIVE_KEYS,
    )
    setDecryptMsg(result.message)
    if (!result.ok) return
    await markDecrypted('MFB_FINAL_ARCHIVE', [...FINAL_ARCHIVE_KEYS])
    await unlockCctvFromFinalArchive()
    await advanceTo(target.advancesTo ?? 'cctv')
    setOutcome({
      kind: 'hit',
      query: 'MFB_FINAL_ARCHIVE',
      message: target.successTitle,
      subMessage: target.content.join('\n'),
      record: {
        id: 'SR-FINAL',
        keywords: [],
        requiredStage: 'final',
        kind: 'final',
        title: target.successTitle,
        classification: 'TOP SECRET',
        status: 'OPEN',
        summary: target.content.join(' '),
        detail: target.content,
        payload: 'cctv',
      },
    })
  }

  return (
    <div className="page search-page">
      <div className="page__head">
        <div>
          <h1 className="page__title">MFB Search Terminal</h1>
          <p className="page__path">
            CaseWorks &gt; DIGITAL DOOMSDAY &gt; Progressive Query Desk
          </p>
        </div>
        <div className="page__head-meta">
          Stage {meta.index}/13 · {meta.label}
        </div>
      </div>

      <section className="panel search-objective">
        <p className="search-objective__label">CURRENT OBJECTIVE</p>
        <h2>{meta.objective}</h2>
        {team.unlockedSearchIds.includes('SR-CAFE') && !bankUnlocked ? (
          <p className="hint">
            Next: survey adjacent commercial nodes — note any financial
            institutions near the verified site.
          </p>
        ) : null}
        {bankUnlocked && !archiveOpen ? (
          <p className="hint">
            Next: decode the corrupted Base64 bank fields, then open
            MFB_FINAL_ARCHIVE.enc with the recovered reference — that releases
            CCTV. No more search queries needed.
          </p>
        ) : null}
        {archiveOpen && !identityExtractOpen ? (
          <p className="hint">
            CCTV released. On the Forensics desk, inspect CCTV-02 native file
            metadata (Creator Tool) for a recoverable token, then decrypt
            DEVICE_ID_EXTRACT.enc below.
          </p>
        ) : null}
        {identityExtractOpen && !aadhaarGateCleared ? (
          <p className="hint">
            Identity extract open. Cross-reference identity subjects in the{' '}
            <Link to="/registry">Civilian Registry</Link>, then enter the
            primary 12-digit extract key below.
          </p>
        ) : null}
        {identityExtractOpen && aadhaarGateCleared ? (
          <p className="hint">
            Primary extract key accepted — device recovery panel below (laptop
            portal, encoded journal, partial audio). Secondary archive token
            remains actionable on this query desk; mirror panel also on
            Forensics.
          </p>
        ) : null}
        {casePaused ? (
          <p className="tag tag--warn">CASE STATUS: PAUSED BY COMMAND</p>
        ) : null}
      </section>

      <section className="win search-terminal">
        <div className="win__title">SECURE QUERY INTERFACE</div>
        <div className="win__body">
          <form className="search-form" onSubmit={(e) => void onSubmit(e)}>
            <label>
              <span>Keyword / reference / location</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter case keyword or reference"
                autoComplete="off"
                spellCheck={false}
                disabled={busy}
              />
            </label>
            <button type="submit" className="btn" disabled={busy}>
              {busy ? 'QUERYING…' : 'EXECUTE SEARCH'}
            </button>
          </form>
          <p className="hint">
            Queries are progression-aware. Future evidence returns ACCESS DENIED
            until prior stages are cleared.
          </p>
        </div>
      </section>

      {outcome ? (
        <section
          className={`win search-result search-result--${outcome.kind}`}
        >
          <div className="win__title">
            QUERY RESULT · {outcome.query || '—'}
          </div>
          <div className="win__body">
            <h2 className="search-result__title">{outcome.message}</h2>
            {outcome.subMessage ? (
              <pre className="search-result__sub">{outcome.subMessage}</pre>
            ) : null}

            {showTransactions ? <TransactionTable /> : null}

            {outcome.kind === 'hit' && outcome.record ? (
              <>
                <table className="data data--compact">
                  <tbody>
                    <tr>
                      <th>Classification</th>
                      <td>{outcome.record.classification}</td>
                    </tr>
                    <tr>
                      <th>Status</th>
                      <td>{outcome.record.status}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="block-label">Analyst notes</div>
                <ol className="notes">
                  {outcome.record.detail.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ol>
              </>
            ) : null}

            {outcome.kind === 'modular' && outcome.modular ? (
              <div className="search-modular">
                <p className="mono">{outcome.modular.fileName}</p>
                <pre>{outcome.modular.content}</pre>
              </div>
            ) : null}

            {showDecrypt ? (
              <form
                className="decrypt-form"
                onSubmit={(e) => void onDecryptAegis(e)}
              >
                <div className="block-label">
                  AEGIS_FIN_408.enc — enter transaction reference
                </div>
                <input
                  value={decryptKey}
                  onChange={(e) => setDecryptKey(e.target.value)}
                  placeholder="Enter unit key"
                  className="mono"
                  autoComplete="off"
                />
                <button type="submit" className="btn">
                  DECRYPT CONTAINER
                </button>
                {decryptMsg ? <p className="hint">{decryptMsg}</p> : null}
              </form>
            ) : null}

            {team.decryptedFiles.includes('AEGIS_FIN_408') &&
            outcome?.kind === 'hit' &&
            (outcome.record?.payload === 'decrypt:AEGIS_FIN_408' ||
              outcome.record?.id === 'SR-AEGIS-REF' ||
              outcome.record?.id === 'SR-DECRYPT-AEGIS') ? (
              <p className="tag tag--ok">
                AEGIS CONTAINER OPEN — extract available on Search Terminal /
                Forensics
              </p>
            ) : null}

            {showIdentityFromOutcome ? (
              <IdentityExtractGallery evidenceMedia={global.evidenceMedia} />
            ) : null}

            {showQr ? (
              <div className="qr-cta">
                <p>
                  Proceed to the Secure Evidence Portal after scanning the
                  physical QR material.
                </p>
                <Link className="btn" to="/portal">
                  OPEN SECURE PORTAL
                </Link>
              </div>
            ) : null}

            {showCctvRelease ? (
              <div className="tx-block">
                <div className="block-label">CCTV ARCHIVE — RELEASED</div>
                <table className="grid">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Subject</th>
                      <th>Title</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CCTV_SLOTS.map((slot) => (
                      <tr key={slot.id}>
                        <td className="mono">{slot.id}</td>
                        <td>{slot.subject}</td>
                        <td>{slot.title}</td>
                        <td>
                          <span className="tag tag--ok">
                            {isCctvUnlocked(slot.id) ? 'AVAILABLE' : 'QUEUED'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="hint" style={{ marginTop: 10 }}>
                  Extract available on Forensics / CCTV Desk — review unlocked
                  camera slots and CCTV-02 metadata next.
                </p>
                <div className="login-form__actions" style={{ marginTop: 12 }}>
                  <Link className="btn" to="/forensics">
                    OPEN CCTV / FORENSICS DESK
                  </Link>
                  <Link className="btn btn--secondary" to="/submit">
                    FILE CASE RECONSTRUCTION
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {bankUnlocked && !showTransactions ? (
        <section className="win">
          <div className="win__title">FINANCIAL EXTRACT · CACHED</div>
          <div className="win__body">
            <p className="hint">
              Previously cleared financial node. Re-query the bank identifier or
              review the extract below.
            </p>
            <TransactionTable />
          </div>
        </section>
      ) : null}

      <section className="win">
        <div className="win__title">FINAL ARCHIVE · MFB_FINAL_ARCHIVE.enc</div>
        <div className="win__body">
          <p className="hint">
            Unit key is recovered from the corrupted ICICI Base64 reference.
            Successful decrypt releases the CCTV footage archive.
          </p>
          {!archiveOpen ? (
            <>
              <form
                className="decrypt-form"
                onSubmit={(e) => void onDecryptFinal(e)}
              >
                <input
                  value={finalKeys}
                  onChange={(e) => setFinalKeys(e.target.value)}
                  placeholder="Enter recovered bank reference"
                  className="mono"
                  autoComplete="off"
                />
                <button type="submit" className="btn">
                  ATTEMPT FINAL DECRYPT
                </button>
              </form>
              {decryptMsg && finalKeys ? (
                <p className="hint">{decryptMsg}</p>
              ) : null}
            </>
          ) : (
            <p className="tag tag--ok">
              ARCHIVE OPEN — CCTV released on Forensics / CCTV Desk · inspect
              CCTV-02 metadata next
            </p>
          )}
        </div>
      </section>

      {archiveOpen || cctv02Open ? (
        <>
          <TaskPanel
            title="DEVICE IDENTITY · DEVICE_ID_EXTRACT.enc"
            done={aadhaarGateCleared}
            summary="Extract key accepted — expand to revisit"
          >
            <p className="hint">
              Key is recovered from CCTV-02 (Monish — Facility Exit) file
              metadata on the Forensics desk. Successful decrypt yields
              extracted ID-document packets (PAN / Aadhaar / registration).
            </p>
            {!identityExtractOpen ? (
              <>
                <form
                  className="decrypt-form"
                  onSubmit={(e) => void onDecryptIdentityExtract(e)}
                >
                  <input
                    value={idExtractKey}
                    onChange={(e) => setIdExtractKey(e.target.value)}
                    placeholder="Enter recovered metadata token"
                    className="mono"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button type="submit" className="btn">
                    DECRYPT IDENTITY EXTRACT
                  </button>
                </form>
                {idExtractMsg ? <p className="hint">{idExtractMsg}</p> : null}
              </>
            ) : (
              <p className="tag tag--ok">
                IDENTITY EXTRACT OPEN — packets below · also on Forensics.
                Cross-check subjects in Civilian Registry, then enter the
                12-digit key here.
              </p>
            )}
            {identityExtractOpen && !showIdentityFromOutcome ? (
              <IdentityExtractGallery evidenceMedia={global.evidenceMedia} />
            ) : null}
            {identityExtractOpen && !aadhaarGateCleared ? (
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
            {!cctv02Open ? (
              <p className="hint">
                <Link to="/forensics">Open Forensics / CCTV</Link> to review
                CCTV-02 metadata if the token is not yet recovered.
              </p>
            ) : null}
          </TaskPanel>
          {aadhaarGateCleared ? <PostAadhaarUnlock /> : null}
        </>
      ) : null}

      {hasCrisis('crisis_call') ? (
        <TaskPanel
          title="CRISIS AUDIO · CALLER IDENTITY"
          done={morseCleared}
          summary={`${MORSE_CALLER_NAME} recovered — expand to replay`}
        >
          <table className="data data--compact">
            <tbody>
              <tr>
                <th>Evidence ID</th>
                <td className="mono">AUD-SUS-01</td>
              </tr>
              <tr>
                <th>Status</th>
                <td>PARTIALLY RECOVERED / MORSE-ENCODED</td>
              </tr>
              <tr>
                <th>Also on</th>
                <td>
                  <Link to="/forensics">Forensics / CCTV Desk</Link>
                </td>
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
            Crisis 2 call fragment. Decode the Morse payload, then enter the
            recovered sender identity in the form below (same card). Also on{' '}
            <Link to="/forensics">Forensics / CCTV Desk</Link>.
          </p>
          <MorseCallerField bare />
        </TaskPanel>
      ) : null}

      <SuspectStatementsViewer />

      <section className="win">
        <div className="win__title">Cleared query indices</div>
        <div className="win__body">
          {history.length === 0 ? (
            <p className="hint">No cleared indices yet.</p>
          ) : (
            <ul className="notes">
              {history.map((id) => (
                <li key={id} className="mono">
                  {id}
                </li>
              ))}
            </ul>
          )}
          <p className="hint">
            Discovered keys: {team.discoveredKeys.join(', ') || '—'}
          </p>
        </div>
      </section>
    </div>
  )
}

function normalizeLoose(raw: string): string {
  return raw.trim().toUpperCase()
}
