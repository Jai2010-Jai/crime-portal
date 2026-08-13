import { useState } from 'react'
import { CASE, SUSPECTS, type RiskLevel, type Suspect } from '../data/case'

function riskTag(risk: RiskLevel) {
  if (risk === 'elevated') return 'tag tag--warn'
  if (risk === 'moderate') return 'tag tag--mid'
  return 'tag'
}

function Dossier({ s }: { s: Suspect }) {
  const v = s.vitals
  return (
    <div className="dossier">
      <div className="dossier__photo">
        <img src={s.portrait} alt="" />
        <div className="mono">
          {s.id}
          <br />
          FILE PHOTO
        </div>
      </div>

      <div className="dossier__main">
        <table className="data data--compact">
          <tbody>
            <tr>
              <th>Name</th>
              <td>
                {s.name}
                {s.alias ? ` (${s.alias})` : ''}
              </td>
              <th>Age</th>
              <td>{v.age}</td>
            </tr>
            <tr>
              <th>DOB</th>
              <td>{v.dob}</td>
              <th>Sex</th>
              <td>{v.sex}</td>
            </tr>
            <tr>
              <th>Height</th>
              <td>{v.height}</td>
              <th>Weight</th>
              <td>{v.weight}</td>
            </tr>
            <tr>
              <th>Shoe size</th>
              <td>{v.shoeSize}</td>
              <th>Handedness</th>
              <td>{v.handedness}</td>
            </tr>
            <tr>
              <th>Eyes / Hair</th>
              <td>
                {v.eyeColor} / {v.hair}
              </td>
              <th>Blood</th>
              <td>{v.bloodType}</td>
            </tr>
            <tr>
              <th>Marks</th>
              <td colSpan={3}>{v.distinguishingMarks}</td>
            </tr>
            <tr>
              <th>Address</th>
              <td colSpan={3}>{v.address}</td>
            </tr>
            <tr>
              <th>Phone</th>
              <td>{s.phone}</td>
              <th>Email</th>
              <td className="mono">{s.email}</td>
            </tr>
            <tr>
              <th>Occupation</th>
              <td colSpan={3}>
                {s.occupation} — {s.employer}
              </td>
            </tr>
            <tr>
              <th>Relationship</th>
              <td colSpan={3}>{s.relationship}</td>
            </tr>
            <tr>
              <th>ID doc</th>
              <td colSpan={3}>{v.idDoc}</td>
            </tr>
          </tbody>
        </table>

        <div className="block-label">Background</div>
        <p className="prose">{s.background}</p>

        <div className="block-label">
          Statement on record — {s.statementTaken}
        </div>
        <p className="statement">{s.statement}</p>

        <div className="dossier__cols">
          <div>
            <div className="block-label">Conflicts</div>
            <ul className="plain-list">
              {s.conflicts.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="block-label">Attributed timeline</div>
            <table className="grid">
              <tbody>
                {s.timeline.map((t) => (
                  <tr key={t.time + t.event}>
                    <td className="mono">{t.time}</td>
                    <td>{t.event}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="block-label">Phone records</div>
            <table className="grid">
              <tbody>
                {s.phoneRecords.map((p) => (
                  <tr key={p.time + p.number}>
                    <td className="mono">{p.time}</td>
                    <td>{p.dir}</td>
                    <td>{p.number}</td>
                    <td>{p.dur}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="block-label">Linked evidence</div>
            <p className="mono">{s.evidenceLinks.join(', ')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Suspects() {
  const [openId, setOpenId] = useState<string | null>(SUSPECTS[0]?.id ?? null)
  const open = SUSPECTS.find((s) => s.id === openId) ?? null

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Persons of Interest</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; POI Database
          </p>
        </div>
        <div className="page__head-meta">{SUSPECTS.length} records loaded</div>
      </div>

      <section className="win">
        <div className="win__title">POI index</div>
        <div className="win__body win__body--flush">
          <table className="grid grid--selectable">
            <thead>
              <tr>
                <th>ID</th>
                <th></th>
                <th>Name</th>
                <th>Age</th>
                <th>Ht</th>
                <th>Shoe</th>
                <th>Occupation</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              {SUSPECTS.map((s) => (
                <tr
                  key={s.id}
                  className={openId === s.id ? 'is-selected' : ''}
                  onClick={() => setOpenId(s.id)}
                >
                  <td className="mono">{s.id}</td>
                  <td className="thumb-cell">
                    <img src={s.portrait} alt="" />
                  </td>
                  <td>{s.name}</td>
                  <td>{s.vitals.age}</td>
                  <td>{s.vitals.height}</td>
                  <td>{s.vitals.shoeSize}</td>
                  <td>{s.occupation}</td>
                  <td>
                    <span className={riskTag(s.risk)}>{s.risk}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {open ? (
        <section className="win" style={{ marginTop: 8 }}>
          <div className="win__title">Dossier — {open.name}</div>
          <div className="win__body">
            <Dossier s={open} />
          </div>
        </section>
      ) : null}
    </div>
  )
}
