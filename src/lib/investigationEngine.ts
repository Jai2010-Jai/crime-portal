import {
  findSearchRecord,
  hasReachedStage,
  normalizeQuery,
  type CrisisId,
  type ModularEvidence,
  type SearchRecord,
  type StageId,
} from '../data/investigation'

export type SearchOutcomeKind =
  | 'hit'
  | 'denied'
  | 'empty'
  | 'modular'

export interface SearchOutcome {
  kind: SearchOutcomeKind
  query: string
  record?: SearchRecord
  modular?: ModularEvidence
  message: string
  subMessage?: string
  advancesTo?: StageId
}

const DENIED_TITLE = 'ACCESS DENIED'
const DENIED_BODY =
  'EVIDENCE RECORD NOT YET AVAILABLE.\nCOMPLETE PREVIOUS INVESTIGATION STAGES FIRST.'
const EMPTY_TITLE = 'NO ACCESSIBLE RECORDS FOUND.'

function recordAccessible(
  record: SearchRecord,
  teamStage: StageId,
  firedCrises: CrisisId[],
  unlockedSearchIds: string[] = [],
): boolean {
  if (hasReachedStage(teamStage, record.requiredStage)) return true
  if (
    record.alsoUnlockCrisis &&
    firedCrises.includes(record.alsoUnlockCrisis)
  ) {
    return true
  }
  // Prior cleared searches also unlock the next link in the chain
  if (record.id === 'SR-BANK' && unlockedSearchIds.includes('SR-CAFE')) {
    return true
  }
  if (record.id === 'SR-AEGIS-REF' && unlockedSearchIds.includes('SR-BANK')) {
    return true
  }
  if (
    record.id === 'SR-7319' &&
    (unlockedSearchIds.includes('SR-AEGIS-REF') ||
      unlockedSearchIds.includes('SR-DECRYPT-AEGIS'))
  ) {
    return true
  }
  return false
}

export function runSearch(
  rawQuery: string,
  teamStage: StageId,
  modularEvidence: ModularEvidence[] = [],
  firedCrises: CrisisId[] = [],
  unlockedSearchIds: string[] = [],
): SearchOutcome {
  const query = normalizeQuery(rawQuery)
  if (!query) {
    return {
      kind: 'empty',
      query,
      message: EMPTY_TITLE,
      subMessage: 'Enter a case keyword, reference, or location identifier.',
    }
  }

  const record = findSearchRecord(query)
  if (record) {
    if (
      !recordAccessible(record, teamStage, firedCrises, unlockedSearchIds)
    ) {
      if (record.silentUntilUnlock) {
        return {
          kind: 'empty',
          query,
          record,
          message: EMPTY_TITLE,
        }
      }
      return {
        kind: 'denied',
        query,
        record,
        message: DENIED_TITLE,
        subMessage: DENIED_BODY,
      }
    }

    return {
      kind: 'hit',
      query,
      record,
      message: record.title,
      subMessage: record.summary,
      advancesTo: record.advancesTo,
    }
  }

  const mod = modularEvidence.find(
    (e) =>
      e.searchable &&
      !e.locked &&
      e.visible &&
      e.keywords.some((k) => normalizeQuery(k) === query),
  )

  if (mod) {
    if (!hasReachedStage(teamStage, mod.unlockStage)) {
      return {
        kind: 'denied',
        query,
        modular: mod,
        message: DENIED_TITLE,
        subMessage: DENIED_BODY,
      }
    }
    return {
      kind: 'modular',
      query,
      modular: mod,
      message: mod.title,
      subMessage: mod.description,
    }
  }

  return {
    kind: 'empty',
    query,
    message: EMPTY_TITLE,
  }
}

export function tryDecrypt(
  _targetId: string,
  key: string,
  correctKey: string,
  multiKeys?: readonly string[],
): { ok: boolean; message: string } {
  const submitted = normalizeQuery(key)
  if (multiKeys && multiKeys.length > 0) {
    // Accept keys joined by | or whitespace/comma separated containing all
    const parts = submitted.split(/[|\s,]+/).filter(Boolean)
    const needed = multiKeys.map((k) => normalizeQuery(k))
    const ok = needed.every((n) => parts.includes(n))
    return ok
      ? { ok: true, message: 'ARCHIVE UNLOCKED' }
      : {
          ok: false,
          message:
            'DECRYPTION FAILED — incomplete key set. Multiple previously discovered references required.',
        }
  }

  if (submitted === normalizeQuery(correctKey)) {
    return { ok: true, message: 'DECRYPTION SUCCESSFUL' }
  }
  return { ok: false, message: 'DECRYPTION FAILED — invalid unit key.' }
}

export function evaluateFinalReport(input: {
  killerId: string
  when: string
  where: string
  motive: string
}): { verified: boolean; score: number; notes: string[] } {
  const notes: string[] = []
  let score = 0

  if (input.killerId === 'POI-01') {
    score += 40
    notes.push('Primary subject identification aligns with forensic chain.')
  } else {
    notes.push('Primary subject identification incomplete.')
  }

  const when = normalizeQuery(input.when)
  if (when.includes('19:47') || when.includes('194712')) {
    score += 25
    notes.push('Temporal marker matches physiological window.')
  } else {
    notes.push('Temporal reconstruction incomplete.')
  }

  const where = normalizeQuery(input.where)
  if (
    where.includes('408') ||
    where.includes('RIVERSIDE') ||
    where.includes('SUITE')
  ) {
    score += 20
    notes.push('Locus matches Riverside Suite 408.')
  } else {
    notes.push('Locus reconstruction incomplete.')
  }

  const motive = input.motive.toLowerCase()
  if (
    ['aegis', 'investigat', 'expos', 'journal', 'mathsis'].some((k) =>
      motive.includes(k),
    )
  ) {
    score += 15
    notes.push('Motive vector consistent with Aegis exposure pressure.')
  } else {
    notes.push('Motive statement lacks corroborating case themes.')
  }

  return { verified: score >= 80, score, notes }
}
