/**
 * Crisis 4 — partial call transcript (AUD-CALL-02).
 * Only Aditya Pokuri’s audio track is recoverable; second-party audio is missing/corrupted.
 *
 * Participant copy rule: avoid “publish”, “post”, and obvious journalism labels
 * in transcript lines. Prefer vague exposure pressure (“put that out”, “release”, etc.).
 *
 * Endgame finale recovers Abhinandan’s missing half (AUD-CALL-02-FULL).
 */

export const ADITYA_CALL_EVIDENCE_ID = 'AUD-CALL-02'
export const ADITYA_CALL_CRISIS_ID = 'crisis_aditya_call' as const

export type CallTranscriptLineKind =
  | 'header'
  | 'speaker'
  | 'pause'
  | 'ellipsis'
  | 'footer'
  | 'note'

export interface CallTranscriptLine {
  kind: CallTranscriptLineKind
  /** Speaker label for speaker lines (e.g. ADITYA) */
  speaker?: string
  text: string
}

export const ADITYA_CALL_META = {
  evidenceId: ADITYA_CALL_EVIDENCE_ID,
  title: 'PARTIAL CALL TRANSCRIPT',
  classification: 'RESTRICTED · FORENSIC AUDIO DESK',
  parties: 'Aditya Pokuri ↔ unidentified second party',
  recoveryStatus: 'SINGLE-TRACK RECOVERY — SECOND PARTY AUDIO MISSING / CORRUPTED',
  recoveredSpeaker: 'Aditya Pokuri',
} as const

export const ADITYA_CALL_FULL_META = {
  evidenceId: 'AUD-CALL-02-FULL',
  title: 'FULL CALL TRANSCRIPT — RECOVERED',
  classification: 'RESTRICTED · AEGIS CONTAINMENT ARCHIVE',
  parties: 'Aditya Pokuri ↔ Abhinandan Paul',
  recoveryStatus: 'DUAL-TRACK RECOVERY — CORRUPTED CHANNEL RESTORED',
  recoveredSpeaker: 'Both parties',
} as const

/** Forensic call log — Aditya side only. */
export const ADITYA_CALL_TRANSCRIPT: CallTranscriptLine[] = [
  {
    kind: 'header',
    text: '[CALL RECORDING — AUDIO RECOVERED]',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: 'Oh, hi.',
  },
  {
    kind: 'pause',
    text: '[PAUSE — SECOND PARTY AUDIO MISSING]',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "No, no. Don't put that out.",
  },
  {
    kind: 'pause',
    text: '[PAUSE]',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "I'm serious. Do not.",
  },
  {
    kind: 'ellipsis',
    text: '···',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "If this gets out, you're going to cause a massive problem.",
  },
  {
    kind: 'ellipsis',
    text: '···',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "I'm warning you.",
  },
  {
    kind: 'pause',
    text: "[PAUSE — ADITYA'S VOICE BECOMES ANGRIER]",
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "Fine. If you release anything about Aegis, I'm going to come after you myself.",
  },
  {
    kind: 'ellipsis',
    text: '···',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "I'll hit you if I have to. I'm not letting you put this out.",
  },
  {
    kind: 'ellipsis',
    text: '···',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: 'You heard me.',
  },
  {
    kind: 'footer',
    text: '[CALL ENDS]',
  },
  {
    kind: 'note',
    text: "NOTE: The second party's audio track is missing/corrupted. Only Aditya Pokuri's voice is recoverable.",
  },
]

/**
 * Endgame recovery — Abhinandan’s missing half restored.
 * Confirms motive pressure without an explicit confession.
 */
export const ADITYA_CALL_FULL_TRANSCRIPT: CallTranscriptLine[] = [
  {
    kind: 'header',
    text: '[CALL RECORDING — FULL AUDIO RECOVERED]',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: 'Oh, hi.',
  },
  {
    kind: 'speaker',
    speaker: 'ABHINANDAN',
    text: "Don't hang up. We need to talk about what I found.",
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "No, no. Don't put that out.",
  },
  {
    kind: 'speaker',
    speaker: 'ABHINANDAN',
    text: "You don't understand what happens if this gets out.",
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "I'm serious. Do not.",
  },
  {
    kind: 'speaker',
    speaker: 'ABHINANDAN',
    text: 'Aegis is bigger than you. Bigger than Mathsis. People will bury both of us.',
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "If this gets out, you're going to cause a massive problem.",
  },
  {
    kind: 'speaker',
    speaker: 'ABHINANDAN',
    text: "I'm not the problem. The investigation is. Your journal. The allocation trail.",
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "I'm warning you, Abhinandan.",
  },
  {
    kind: 'speaker',
    speaker: 'ABHINANDAN',
    text: "Then stop me from releasing it. Because if I walk away tonight, Aegis goes public.",
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "Fine. If you release anything about Aegis, I'm going to come after you myself.",
  },
  {
    kind: 'speaker',
    speaker: 'ABHINANDAN',
    text: "Come to Suite four-zero-eight. Nineteen forty-seven. We'll settle this before anyone else sees the file.",
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: "I'll hit you if I have to. I'm not letting you put this out.",
  },
  {
    kind: 'speaker',
    speaker: 'ABHINANDAN',
    text: "Then we're done talking.",
  },
  {
    kind: 'speaker',
    speaker: 'ADITYA',
    text: 'You heard me.',
  },
  {
    kind: 'footer',
    text: 'CALL TERMINATED — 19:46:31',
  },
  {
    kind: 'note',
    text: 'NOTE: Second-party track restored from LAST_TRANSMISSION recovery chain. Speakers identified as Aditya Pokuri and Abhinandan Paul.',
  },
]

/** Corrupted one-sided laptop message recovered in Last Transmission. */
export const LAST_TRANSMISSION_LINES: Array<{
  kind: 'speech' | 'corrupt' | 'static' | 'terminate'
  text: string
}> = [
  {
    kind: 'speech',
    text: "If you're hearing this, then they found me.",
  },
  {
    kind: 'speech',
    text: "I've already sent everything I have.",
  },
  {
    kind: 'speech',
    text: "There's only one thing left you need to know.",
  },
  {
    kind: 'corrupt',
    text: '[AUDIO CORRUPTED]',
  },
  {
    kind: 'speech',
    text: 'Suite four-zero-eight...',
  },
  {
    kind: 'static',
    text: '[STATIC]',
  },
  {
    kind: 'speech',
    text: 'slf defe',
  },
  {
    kind: 'speech',
    text: 'ab p',
  },
  {
    kind: 'speech',
    text: 'https://victim-reclaptop.netlify.app/',
  },
  {
    kind: 'terminate',
    text: '[FILE TERMINATED]',
  },
]
