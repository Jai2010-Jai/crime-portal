import { useEffect, useState, type ReactNode } from 'react'

/**
 * Investigation task chrome: stays open while incomplete, auto-minimizes
 * when done so the desk doesn’t flood with finished work. Players can expand.
 */
export function TaskPanel({
  title,
  done,
  summary,
  children,
  className = '',
}: {
  title: string
  done: boolean
  /** Short line shown in the collapsed header when done. */
  summary?: string
  children: ReactNode
  className?: string
}) {
  const [open, setOpen] = useState(!done)

  useEffect(() => {
    if (done) setOpen(false)
  }, [done])

  return (
    <section className={`task-panel${done ? ' is-done' : ''}${open ? ' is-open' : ''} ${className}`.trim()}>
      <button
        type="button"
        className="task-panel__toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="task-panel__title">{title}</span>
        <span className="task-panel__meta">
          {done ? (
            <span className="task-panel__status">COMPLETE</span>
          ) : (
            <span className="task-panel__status task-panel__status--live">ACTIVE</span>
          )}
          {done && summary && !open ? (
            <span className="task-panel__summary">{summary}</span>
          ) : null}
          <span className="task-panel__chevron" aria-hidden>
            {open ? '▾' : '▸'}
          </span>
        </span>
      </button>
      {open ? <div className="task-panel__body">{children}</div> : null}
    </section>
  )
}
