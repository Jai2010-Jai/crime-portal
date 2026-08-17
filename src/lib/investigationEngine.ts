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
  decryptedFiles: string[] = [],
): boolean {
  if (
    record.id === 'SR-7319' &&
    !decryptedFiles.includes('AADHAAR_GATE')
  ) {
    return false
  }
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
  // Post-ICICI path: no further search unlocks. Players decode Base64 bank
  // fields and open MFB_FINAL_ARCHIVE directly for CCTV release.
  return false
}

export function runSearch(
  rawQuery: string,
  teamStage: StageId,
  modularEvidence: ModularEvidence[] = [],
  firedCrises: CrisisId[] = [],
  unlockedSearchIds: string[] = [],
  decryptedFiles: string[] = [],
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
      !recordAccessible(
        record,
        teamStage,
        firedCrises,
        unlockedSearchIds,
        decryptedFiles,
      )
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

/** Soft-normalize decrypt keys: collapse punctuation, Pokhari↔Pokuri. */
export function normalizeDecryptKey(raw: string): string {
  return normalizeQuery(raw)
    .replace(/[–—−]/g, '-')
    .replace(/POKHARI/g, 'POKURI')
    .replace(/[^A-Z0-9|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function keyMatchesAccepted(
  submitted: string,
  accepted: readonly string[],
): boolean {
  const s = normalizeDecryptKey(submitted)
  return accepted.some((a) => {
    const n = normalizeDecryptKey(a)
    if (s === n) return true
    // Compact form: ADITYAPOKURI17 ↔ ADITYA POKURI 17 / POKURI-17
    const sCompact = s.replace(/[\s-]/g, '')
    const nCompact = n.replace(/[\s-]/g, '')
    return sCompact === nCompact
  })
}

export function tryDecrypt(
  _targetId: string,
  key: string,
  correctKey: string,
  multiKeys?: readonly string[],
  alternateKeys?: readonly string[],
): { ok: boolean; message: string } {
  const submitted = normalizeQuery(key)

  if (alternateKeys && alternateKeys.length > 0) {
    const pool = Array.from(
      new Set([correctKey, ...alternateKeys, ...(multiKeys ?? [])]),
    )
    if (keyMatchesAccepted(key, pool)) {
      return { ok: true, message: 'DECRYPTION SUCCESSFUL' }
    }
    return { ok: false, message: 'DECRYPTION FAILED — invalid unit key.' }
  }

  if (multiKeys && multiKeys.length > 0) {
    // Accept keys joined by | or whitespace/comma separated containing all
    const parts = submitted.split(/[|\s,]+/).filter(Boolean)
    const needed = multiKeys.map((k) => normalizeQuery(k))
    // Single-key archives also accept the raw key string alone
    const ok =
      needed.length === 1
        ? submitted === needed[0] || parts.includes(needed[0])
        : needed.every((n) => parts.includes(n))
    return ok
      ? {
          ok: true,
          message:
            'ARCHIVE UNLOCKED — CCTV RELEASE AUTHORIZED · open Forensics / CCTV Desk',
        }
      : {
          ok: false,
          message:
            needed.length === 1
              ? 'DECRYPTION FAILED — invalid unit key. Decode the corrupted ICICI reference and retry.'
              : 'DECRYPTION FAILED — incomplete key set. Multiple previously discovered references required.',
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
    where.includes('TAJ') ||
    where.includes('MG ROAD') ||
    where.includes('MGROAD') ||
    where.includes('HOTEL TAJ') ||
    where.includes('RIVERSIDE') ||
    where.includes('SUITE')
  ) {
    score += 20
    notes.push('Locus matches Hotel Taj MG Road Suite 408.')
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

/** Endgame containment authorization — free-text KILLER / TIME / WHERE / MOTIVE. */
export function evaluateEndgameAuthorization(input: {
  killer: string
  time: string
  motive: string
  where?: string
  projectAegis?: string
}): { ok: boolean; notes: string[] } {
  const notes: string[] = []
  const killer = normalizeQuery(input.killer)
  const killerOk =
    killer.includes('ABHINANDAN') ||
    killer === 'POI-01' ||
    killer.includes('POI-01') ||
    killer.replace(/[^A-Z0-9]/g, '') === 'POI01'
  if (killerOk) notes.push('Subject identity confirmed.')
  else notes.push('Subject identity rejected.')

  const when = normalizeQuery(input.time).replace(/[^0-9:]/g, '')
  const timeOk =
    when.includes('19:47:12') ||
    when.includes('194712') ||
    when === '19:47' ||
    when.includes('19:47')
  if (timeOk) notes.push('Temporal marker confirmed.')
  else notes.push('Temporal marker rejected.')

  const where = normalizeQuery(input.where ?? '')
  const whereProvided = Boolean(input.where?.trim())
  const whereOk =
    !whereProvided ||
    where.includes('408') ||
    where.includes('TAJ') ||
    where.includes('MG ROAD') ||
    where.includes('MGROAD') ||
    where.includes('HOTEL TAJ') ||
    where.includes('RIVERSIDE') ||
    where.includes('SUITE')
  if (!whereProvided) notes.push('Locus omitted.')
  else if (whereOk) notes.push('Locus confirmed.')
  else notes.push('Locus rejected.')

  const motive = input.motive.toLowerCase()
  const motiveOk = ['aegis', 'investigat', 'expos', 'journal', 'mathsis'].some(
    (k) => motive.includes(k),
  )
  if (motiveOk) notes.push('Motive vector confirmed.')
  else notes.push('Motive vector rejected.')

  const projectAegis = (input.projectAegis ?? '').trim()
  const projectProvided = Boolean(projectAegis)
  const projectOk = !projectProvided || projectAegis.length >= 8
  if (projectProvided && projectOk) notes.push('Project Aegis description accepted.')
  else if (projectProvided) notes.push('Project Aegis description incomplete.')

  return {
    ok: killerOk && timeOk && whereOk && motiveOk && projectOk,
    notes,
  }
}
