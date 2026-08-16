import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  BANK_TRANSACTIONS,
  CCTV_SLOTS,
  DECRYPT_TARGETS,
  FINAL_ARCHIVE_KEYS,
  IDENTITY_RECORDS,
  STAGE_META,
} from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'
import { tryDecrypt } from '../lib/investigationEngine'
import type { SearchOutcome } from '../lib/investigationEngine'

function TransactionTable() {
  return (
    <div className="tx-block">
      <div className="block-label">ICICI BANK · TRANSACTION EXTRACT</div>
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
              <td>{tx.description}</td>
              <td className="mono">{tx.amount}</td>
              <td className="mono">{tx.reference}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">
        Identify any material transfer linked to the case. A transaction
        reference may function as a unit key — query it in this terminal.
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
    global,
  } = useInvestigation()
  const [query, setQuery] = useState('')
  const [outcome, setOutcome] = useState<SearchOutcome | null>(null)
  const [busy, setBusy] = useState(false)
  const [decryptKey, setDecryptKey] = useState('')
  const [decryptMsg, setDecryptMsg] = useState<string | null>(null)
  const [finalKeys, setFinalKeys] = useState('')

  const meta = STAGE_META[effectiveStage]
  const bankUnlocked = team.unlockedSearchIds.includes('SR-BANK')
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

  const showIdentity =
    team.decryptedFiles.includes('AEGIS_FIN_408') &&
    outcome?.kind === 'hit' &&
    (outcome.record?.kind === 'identity' ||
      outcome.record?.id === 'SR-AEGIS-REF' ||
      outcome.record?.id === 'SR-DECRYPT-AEGIS')

  const showQr =
    outcome?.kind === 'hit' &&
    (outcome.record?.payload === 'qr' || outcome.record?.payload === 'portal')

  const showCctvRelease =
    team.decryptedFiles.includes('MFB_FINAL_ARCHIVE') &&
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
            Next: examine the surrounding environment and query any adjacent
            nodes you identify.
          </p>
        ) : null}
        {bankUnlocked && !team.unlockedSearchIds.includes('SR-AEGIS-REF') ? (
          <p className="hint">
            Next: review the financial extract and query any material
            reference you isolate.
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

            {/* Transactions first — this is the critical ICICI BANK payload */}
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

            {showIdentity ? (
              <div className="identity-block">
                <div className="block-label">MFB IDENTITY EXTRACTION</div>
                <ul className="identity-list">
                  {IDENTITY_RECORDS.map((r) => {
                    const card = global.evidenceMedia?.[`ID-${r.id}`]
                    return (
                      <li key={r.id}>
                        <strong>
                          {r.label} — {r.id}
                        </strong>
                        <span>{r.note}</span>
                        {card ? (
                          <img
                            src={card.url}
                            alt={`${r.label} identity card`}
                            className="identity-card-img"
                          />
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
                <p className="hint">
                  One record yields the next searchable key. Search that number
                  next.
                </p>
              </div>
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
            Requires multiple keys discovered across the investigation.
            Successful decrypt releases the CCTV footage archive.
          </p>
          <form
            className="decrypt-form"
            onSubmit={(e) => void onDecryptFinal(e)}
          >
            <input
              value={finalKeys}
              onChange={(e) => setFinalKeys(e.target.value)}
              placeholder="Enter discovered keys"
              className="mono"
              autoComplete="off"
            />
            <button type="submit" className="btn">
              ATTEMPT FINAL DECRYPT
            </button>
          </form>
          {decryptMsg && finalKeys ? <p className="hint">{decryptMsg}</p> : null}
          {team.decryptedFiles.includes('MFB_FINAL_ARCHIVE') ? (
            <p className="tag tag--ok">
              ARCHIVE OPEN — CCTV released · file case reconstruction
            </p>
          ) : null}
        </div>
      </section>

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
