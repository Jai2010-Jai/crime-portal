import { useMemo, useState, type FormEvent } from 'react'
import { CASE } from '../data/case'
import {
  REGISTRY_RECORDS,
  searchRegistry,
  type RegistryRecord,
  type RegistryCategory,
} from '../data/registry'
import { useInvestigation } from '../context/InvestigationContext'

function categoryTag(cat: RegistryCategory) {
  if (cat === 'poi') return 'tag tag--warn'
  if (cat === 'victim') return 'tag tag--mid'
  if (cat === 'witness') return 'tag tag--ok'
  return 'tag'
}

function riskTag(risk: string | undefined) {
  if (risk === 'elevated') return 'tag tag--warn'
  if (risk === 'moderate') return 'tag tag--mid'
  if (risk === 'low') return 'tag tag--ok'
  return 'tag'
}

function RecordDetail({ record }: { record: RegistryRecord }) {
  return (
    <div className="registry-detail">
      <div className="registry-detail__head">
        {record.portrait ? (
          <img
            src={record.portrait}
            alt=""
            className="registry-detail__photo"
          />
        ) : (
          <div className="registry-detail__photo registry-detail__photo--blank mono">
            {record.portraitInitials ?? '—'}
          </div>
        )}
        <div>
          <h2 className="registry-detail__name">{record.name}</h2>
          <p className="mono registry-detail__id">
            {record.id}
            {record.sourcePoiId ? ` · ${record.sourcePoiId}` : ''}
          </p>
          <div className="registry-detail__tags">
            <span className={categoryTag(record.category)}>
              {record.category.toUpperCase()}
            </span>
            {record.risk ? (
              <span className={riskTag(record.risk)}>{record.risk}</span>
            ) : null}
            <span className="tag">{record.status}</span>
          </div>
        </div>
      </div>

      <div className="block-label">Basic information</div>
      <table className="data data--compact">
        <tbody>
          <tr>
            <th>Name</th>
            <td>{record.name}</td>
            <th>Age</th>
            <td>{record.age ?? '—'}</td>
          </tr>
          <tr>
            <th>DOB</th>
            <td>{record.dob ?? '—'}</td>
            <th>Sex</th>
            <td>{record.sex ?? '—'}</td>
          </tr>
          <tr>
            <th>Occupation</th>
            <td colSpan={3}>
              {record.occupation}
              {record.employer && record.employer !== '—'
                ? ` — ${record.employer}`
                : ''}
            </td>
          </tr>
          <tr>
            <th>Aliases</th>
            <td colSpan={3}>
              {record.aliases.length ? record.aliases.join(' · ') : '—'}
            </td>
          </tr>
          <tr>
            <th>Status</th>
            <td colSpan={3}>{record.status}</td>
          </tr>
          <tr>
            <th>Address</th>
            <td colSpan={3}>{record.address ?? '—'}</td>
          </tr>
          <tr>
            <th>Phone</th>
            <td>{record.phone ?? '—'}</td>
            <th>Nationality</th>
            <td>{record.nationality ?? '—'}</td>
          </tr>
          <tr>
            <th>ID doc</th>
            <td colSpan={3} className="mono">
              {record.idDoc ?? '—'}
            </td>
          </tr>
          {record.email ? (
            <tr>
              <th>Email</th>
              <td colSpan={3} className="mono">
                {record.email}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <div className="block-label">File summary</div>
      <p className="prose">{record.summary}</p>

      <div className="block-label">Crime history / registry flags</div>
      {record.crimeHistory.length === 0 ? (
        <p className="hint mono">NO PRIOR ENTRIES ON FILE</p>
      ) : (
        <table className="grid">
          <thead>
            <tr>
              <th>Date</th>
              <th>Charge / flag</th>
              <th>Disposition</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {record.crimeHistory.map((c) => (
              <tr key={c.date + c.charge}>
                <td className="mono">{c.date}</td>
                <td>{c.charge}</td>
                <td className="mono">{c.disposition}</td>
                <td>{c.notes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {record.flags.length > 0 ? (
        <>
          <div className="block-label">Investigator flags</div>
          <ul className="plain-list">
            {record.flags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </>
      ) : null}

      <div className="block-label">Relation to case / suspects</div>
      <p className="prose">{record.relationToCase}</p>
      {record.linkedRefs.length > 0 ? (
        <p className="mono hint">
          Linked refs: {record.linkedRefs.join(', ')}
        </p>
      ) : null}
    </div>
  )
}

export function Registry() {
  const { recordRegistryHit } = useInvestigation()
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const results = useMemo(
    () => (submitted ? searchRegistry(submitted) : []),
    [submitted],
  )

  const selected =
    results.find((r) => r.id === selectedId) ?? results[0] ?? null

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const q = query.trim()
    setSubmitted(q)
    setSelectedId(null)
    const hits = searchRegistry(q)
    for (const r of hits) {
      void recordRegistryHit(r.id)
    }
  }

  function selectRecord(r: RegistryRecord) {
    setSelectedId(r.id)
    void recordRegistryHit(r.id)
  }

  return (
    <div className="page registry-page">
      <div className="page__head">
        <div>
          <h1 className="page__title">MFB Civilian Registry</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Person Index
          </p>
        </div>
        <div className="page__head-meta">
          {REGISTRY_RECORDS.length} indexed records
        </div>
      </div>

      <section className="win">
        <div className="win__title">PERSON INDEX QUERY</div>
        <div className="win__body">
          <form className="search-form" onSubmit={onSubmit}>
            <label>
              <span>Name / alias / registry ID</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter legal name, alias, or REG-/POI- id"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <button type="submit" className="btn">
              QUERY REGISTRY
            </button>
          </form>
          <p className="hint">
            Cross-indexes POI dossiers, decedent file, and peripheral civilian
            extracts. Matches on name, aliases, and registry identifiers.
          </p>
        </div>
      </section>

      {!submitted ? (
        <p className="poi-gallery-hint mono">
          Enter a name to query the MFB person index.
        </p>
      ) : results.length === 0 ? (
        <section className="win search-result search-result--empty">
          <div className="win__title">QUERY RESULT · {submitted}</div>
          <div className="win__body">
            <h2 className="search-result__title">NO RECORDS</h2>
            <pre className="search-result__sub">
              {`MFB CIVILIAN REGISTRY · INDEX MISS
No person file matches the submitted query.

Query: ${submitted}
Indexed corpus: ${REGISTRY_RECORDS.length} records
Status: EMPTY — NOT AN ERROR CONDITION`}
            </pre>
          </div>
        </section>
      ) : (
        <div className="registry-layout">
          <section className="win">
            <div className="win__title">
              MATCHES · {results.length} HIT{results.length === 1 ? '' : 'S'}
            </div>
            <div className="win__body win__body--flush">
              <ul className="registry-results" role="list">
                {results.map((r) => {
                  const active = selected?.id === r.id
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        className={`registry-results__row${active ? ' is-active' : ''}`}
                        onClick={() => selectRecord(r)}
                        aria-pressed={active}
                      >
                        <span className="mono registry-results__id">{r.id}</span>
                        <span className="registry-results__name">{r.name}</span>
                        <span className={categoryTag(r.category)}>
                          {r.category}
                        </span>
                        <span className="registry-results__occ mono">
                          {r.occupation}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          {selected ? (
            <section className="win">
              <div className="win__title">
                FILE · {selected.name}
              </div>
              <div className="win__body">
                <RecordDetail record={selected} />
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  )
}
