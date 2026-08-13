import { useState } from 'react'
import { CASE, EVIDENCE, type EvidenceItem, type EvidenceType } from '../data/case'

const TYPE_LABEL: Record<EvidenceType, string> = {
  cctv: 'CCTV',
  photo: 'PHOTO',
  email: 'EMAIL',
  chat: 'CHAT',
  call: 'CDR',
  audio: 'AUDIO',
  fingerprint: 'PRINT',
  gps: 'GPS',
  archive: 'ARCHIVE',
}

function EvidenceDetail({
  item,
  onClose,
}: {
  item: EvidenceItem
  onClose: () => void
}) {
  return (
    <aside className="detail-pane">
      <div className="win">
        <div className="win__title">
          Evidence detail — {item.id}
          <button type="button" className="win__action" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="win__body">
          <table className="data data--compact">
            <tbody>
              <tr>
                <th>Title</th>
                <td>{item.title}</td>
              </tr>
              <tr>
                <th>Type</th>
                <td>{TYPE_LABEL[item.type]}</td>
              </tr>
              <tr>
                <th>Filename</th>
                <td className="mono">{item.filename}</td>
              </tr>
              <tr>
                <th>Collected</th>
                <td className="mono">{item.collected}</td>
              </tr>
              <tr>
                <th>Source</th>
                <td>{item.source}</td>
              </tr>
              <tr>
                <th>Custody</th>
                <td className="mono">{item.custody}</td>
              </tr>
              <tr>
                <th>Class</th>
                <td>{item.classification}</td>
              </tr>
              <tr>
                <th>Summary</th>
                <td>{item.summary}</td>
              </tr>
            </tbody>
          </table>
          <div className="block-label">Analyst notes</div>
          <ol className="notes">
            {item.detail.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </div>
      </div>
    </aside>
  )
}

export function Evidence() {
  const [selected, setSelected] = useState<EvidenceItem | null>(null)

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Evidence Register</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Evidence
          </p>
        </div>
        <div className="page__head-meta">
          {EVIDENCE.length} records ·{' '}
          {EVIDENCE.filter((e) => e.encrypted).length} encrypted (key pending)
        </div>
      </div>

      <div className={`page__cols${selected ? ' page__cols--detail' : ''}`}>
        <section className="win">
          <div className="win__title">Item list</div>
          <div className="win__body win__body--flush">
            <table className="grid grid--selectable">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Filename</th>
                  <th>Custody</th>
                  <th>Access</th>
                </tr>
              </thead>
              <tbody>
                {EVIDENCE.map((item) => {
                  const locked = !item.unlocked
                  return (
                    <tr
                      key={item.id}
                      className={`${selected?.id === item.id ? 'is-selected' : ''}${locked ? ' is-locked' : ''}`}
                      onClick={() => {
                        if (!locked) setSelected(item)
                      }}
                    >
                      <td className="mono">{item.id}</td>
                      <td>{TYPE_LABEL[item.type]}</td>
                      <td>{item.title}</td>
                      <td className="mono truncate">{item.filename}</td>
                      <td className="mono">{item.custody}</td>
                      <td>
                        {item.encrypted ? (
                          <span className="tag tag--warn">ENCRYPTED</span>
                        ) : locked ? (
                          <span className="tag">LOCKED</span>
                        ) : (
                          <span className="tag tag--ok">OPEN</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="win__footer">
            Double-click disabled. Select OPEN rows to view. Encrypted items
            await key issuance from event control.
          </div>
        </section>

        {selected ? (
          <EvidenceDetail item={selected} onClose={() => setSelected(null)} />
        ) : null}
      </div>
    </div>
  )
}
