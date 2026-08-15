/** Deterministic cool agent codenames from a real name. */

const CODE_WORDS = [
  'Nightwire',
  'Cipher',
  'Shadowfox',
  'Ironveil',
  'Ghostline',
  'Ravenlock',
  'Silentaxe',
  'Coldsignal',
  'Blacktrace',
  'Redvector',
  'Nullpoint',
  'Ashprotocol',
  'Voxknife',
  'Glasshound',
  'Stormarchive',
  'Quietblade',
  'Darkrelay',
  'Pulseforge',
  'Obsidian',
  'Wraithcode',
  'Falconet',
  'Mirage',
  'Lockstep',
  'Hexrail',
  'Specter',
  'Driftnet',
  'Coppermask',
  'Voidmark',
  'Signalburn',
  'Frostbyte',
] as const

function hashName(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** e.g. "Alapan Das" → "Agent Nightwire" */
export function makeAgentName(realName: string): string {
  const key = realName.trim().toLowerCase()
  if (!key) return 'Agent Unknown'
  const word = CODE_WORDS[hashName(key) % CODE_WORDS.length]!
  return `Agent ${word}`
}

export function makeAgentNames(realNames: string[]): string[] {
  const used = new Set<string>()
  return realNames.map((name) => {
    let agent = makeAgentName(name)
    let i = 1
    while (used.has(agent)) {
      const alt =
        CODE_WORDS[(hashName(name) + i) % CODE_WORDS.length]!
      agent = `Agent ${alt}`
      i++
    }
    used.add(agent)
    return agent
  })
}
