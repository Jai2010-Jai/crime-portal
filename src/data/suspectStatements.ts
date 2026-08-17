/**
 * MFB — SUSPECT STATEMENTS dossier.
 * Unlocked after MORSE_CALLER (Ramanand Vishwakarma) is correctly submitted.
 *
 * Role canon (matches case.ts):
 * - Anagha = Director of Finance (₹5 crore / funding)
 * - Teesha = Former research partner (Hotel Taj MG Road / Aegis purpose warning)
 * - Caller / POI-02: Ramanand Vishwakarma (canonical; Vishwakumar accepted as alias spelling in registry)
 */

export const SUSPECT_STATEMENTS_FILE_ID = 'SUSPECT_STATEMENTS'
export const SUSPECT_STATEMENTS_TITLE = 'MFB — SUSPECT STATEMENTS'
export const SUSPECT_STATEMENTS_ASSET = '/evidence/MFB_SUSPECT_STATEMENTS.md'

export interface SuspectQA {
  q: string
  a: string
}

export interface SuspectStatementEntry {
  number: number
  name: string
  occupation: string
  relationship?: string
  questions: SuspectQA[]
}

export interface InvestigatorNote {
  paragraphs: string[]
  bullets: string[]
  questions: { preface: string; text: string }[]
}

export const SUSPECT_STATEMENTS: SuspectStatementEntry[] = [
  {
    number: 1,
    name: 'ABHINANDAN PAUL',
    occupation: 'Investigative Journalist',
    questions: [
      {
        q: 'Why were you investigating Mathsis Labs?',
        a: "I received information suggesting that something inside Mathsis Labs was being kept hidden from the public. I wasn't interested in ordinary corporate misconduct. The information I received pointed toward something much bigger.",
      },
      {
        q: 'What do you know about Project Aegis?',
        a: 'Only what I discovered during my investigation. It appeared to be a highly restricted project with very few people knowing what was actually being developed.',
      },
      {
        q: 'Did you ever investigate Aditya Pokuri specifically?',
        a: "Not at first. My investigation was about Mathsis Labs. Aditya's name kept appearing as I followed the trail.",
      },
      {
        q: 'Why would someone want to stop your investigation?',
        a: 'If what I was uncovering was accurate, someone had a very good reason to make sure certain information never became public.',
      },
      {
        q: 'Did Aditya know you were investigating the project?',
        a: "I don't know. We never communicated directly.",
      },
    ],
  },
  {
    number: 2,
    name: 'RAMANAND VISHWAKARMA',
    occupation: 'AI Research Engineer',
    relationship: 'Former Best Friend',
    questions: [
      {
        q: 'What changed between you and Aditya?',
        a: "Project Aegis changed everything. We were both being considered for it, and somehow I was suddenly told I wasn't available.",
      },
      {
        q: 'Do you believe Aditya was responsible?',
        a: 'I believed he knew more than he admitted. He became different after getting involved with Aegis. He stopped telling me things.',
      },
      {
        q: 'Did you ever ask him what the project actually was?',
        a: 'Of course. He always said it was classified.',
      },
      {
        q: 'Did you think he had done something wrong?',
        a: "I thought he'd made a choice that cost me my opportunity. I didn't understand how important that project really was until much later.",
      },
      {
        q: 'What do you mean by "important"?',
        a: "I started hearing things. People at Mathsis were treating Aegis like it wasn't just another research project.",
      },
      {
        q: 'Did Aditya ever seem worried about anything outside Project Aegis?',
        a: 'Once. He asked me whether I\'d heard from Abhinandan Paul. I asked why, and he just said, "That guy is getting too close." I assumed he meant the company, not him personally.',
      },
      {
        q: "How was Aditya's relationship with the others?",
        a: "I don't know everyone's business. But he had a serious problem with his professor — something about copied work, credit. It got big. Bigger than a normal academic argument.",
      },
    ],
  },
  {
    number: 3,
    name: 'TEESHA',
    occupation: 'Former Research Partner',
    questions: [
      {
        q: 'Why did you contact Aditya about Project Aegis?',
        a: 'Because there were things about the project that I believed he needed to hear.',
      },
      {
        q: 'What kind of things?',
        a: 'Things about what the project was becoming.',
      },
      {
        q: 'What was Project Aegis supposed to be?',
        a: "Originally, it was research. At least that's what I believed.",
      },
      {
        q: 'And later?',
        a: 'The purpose changed. Or perhaps we simply discovered what its real purpose had been all along.',
      },
      {
        q: "Why couldn't you discuss this over text?",
        a: "Because I didn't trust written communication anymore.",
      },
      {
        q: 'Did you believe Aditya was in danger?',
        a: "I believed he had discovered something he wasn't supposed to discover.",
      },
      {
        q: 'Did you tell him who was responsible?',
        a: 'I tried to warn him. He already knew more than I did.',
      },
      {
        q: 'What did you tell him at Hotel Taj MG Road?',
        a: 'I told him that if he continued digging into Aegis, people were going to notice.',
      },
      {
        q: 'Did Aditya seem frightened?',
        a: "No. That's what worried me. He thought exposing the truth was more important than protecting himself.",
      },
    ],
  },
  {
    number: 4,
    name: 'AGRIM MALLIK',
    occupation: 'Fitness Coach',
    questions: [
      {
        q: 'Why did you hate Aditya?',
        a: "I didn't hate him. I was angry because he betrayed me and my relationship.",
      },
      {
        q: 'Did Aditya ever talk to you about his work?',
        a: "Not really. He became secretive. Whenever I asked what he was working on, he'd joke about it being classified.",
      },
      {
        q: 'Did you know about Project Aegis?',
        a: "I'd heard the name.",
      },
      {
        q: 'From Aditya?',
        a: 'Once or twice. He never explained what it was.',
      },
      {
        q: 'Did you ever notice anything unusual about him after joining the project?',
        a: 'He stopped acting like the same person. He was constantly worried about who knew what. He even told me once that some things were better left unknown.',
      },
      {
        q: 'Did you believe he was hiding something?',
        a: "Absolutely. I just thought it was work stuff. I didn't realize how serious it might have been.",
      },
    ],
  },
  {
    number: 5,
    name: 'MONISH SENTHILKUMAR',
    occupation: 'Professor of Artificial Intelligence',
    questions: [
      {
        q: 'Where were you on the night of 17 August, when Aditya was murdered?',
        a: "I was at the university. I often stay late to finish paperwork and administrative work, so being there past 7 wasn't unusual for me.",
      },
      {
        q: 'What was your dispute with Aditya?',
        a: 'He accused me of publishing research without proper credit. He filed a lawsuit against me.',
      },
      {
        q: 'Why was the research so important to him?',
        a: 'Aditya believed his work was being stolen from him. He was extremely protective of his research.',
      },
      {
        q: 'Was any of that research connected to Project Aegis?',
        a: 'Some of the ideas overlapped with work being done around Aegis.',
      },
      {
        q: 'Did Aditya ever tell you what Aegis actually involved?',
        a: 'No. But he once told me that the research was "bigger than a paper" and that certain people would do almost anything to keep control of it.',
      },
      {
        q: 'Did you believe him?',
        a: 'At the time, I thought he was being dramatic.',
      },
      {
        q: 'Do you still think he was exaggerating?',
        a: 'No.',
      },
      {
        q: 'Did Aditya discuss the investigation with you?',
        a: 'Briefly. He mentioned Abhinandan and said the investigation was getting closer to something. He wouldn\'t tell me what. He just said, "If he publishes what he\'s found, Aegis is over."',
      },
    ],
  },
  {
    number: 6,
    name: 'NEEL',
    occupation: '[REDACTED]',
    questions: [
      {
        q: 'How well did you know Aditya?',
        a: 'We were friends. We talked pretty regularly.',
      },
      {
        q: 'Did he ever discuss his work with you?',
        a: "He kept most of it secret. I'd joke about him working on some top-secret government project or something.",
      },
      {
        q: 'Did he ever mention Project Aegis by name?',
        a: 'Once. He immediately changed the subject.',
      },
      {
        q: 'Did that seem strange?',
        a: "Yeah. Aditya normally couldn't keep his mouth shut about stuff he was excited about.",
      },
      {
        q: 'Did he ever seem worried?',
        a: 'A few times. Especially recently. He said something like, "If this gets out, everything changes."',
      },
      {
        q: 'Did you ask what he meant?',
        a: "I did. He just told me to forget he'd said it.",
      },
      {
        q: 'Did you know who he was afraid of?',
        a: "No. But whatever Aegis was, it clearly wasn't just another research project.",
      },
    ],
  },
  {
    number: 7,
    name: 'ANAGHA',
    occupation: 'Director of Finance, Mathsis Labs',
    questions: [
      {
        q: 'What was your conflict with Aditya?',
        a: 'Five crore rupees had been redirected from an R&D allocation into Project Aegis without complete authorization.',
      },
      {
        q: 'Why was that significant?',
        a: "Because money doesn't disappear into a project without somebody knowing where it's going.",
      },
      {
        q: 'Did Aditya explain what the money was being used for?',
        a: 'He said the project took priority. He refused to provide the documentation I requested.',
      },
      {
        q: 'Did you believe Project Aegis was dangerous?',
        a: "I believed it was being operated without proper oversight. That's dangerous enough.",
      },
      {
        q: 'Did you ever discover who was behind the project?',
        a: "I discovered that Aditya wasn't acting alone. There were people above and around him who clearly had an interest in keeping the project moving.",
      },
      {
        q: 'Could the financial investigation have exposed something beyond the missing money?',
        a: 'Yes. If the Board had fully investigated the transfer, they would have started asking what Aegis was actually being funded to do.',
      },
    ],
  },
]

export const INVESTIGATOR_NOTE: InvestigatorNote = {
  paragraphs: [
    'Individually, the statements provide little more than conflicting personal motives.',
    'Taken together, however, a consistent pattern emerges:',
  ],
  bullets: [
    'Abhinandan was investigating Mathsis Labs because of information surrounding Aegis.',
    'Ramanand remembers Aditya saying that Abhinandan was "getting too close."',
    'Ramanand recalls Aditya having a serious dispute with his professor over credit for research work.',
    'Agrim noticed Aditya becoming increasingly secretive.',
    'Monish recalls Aditya saying that if Abhinandan published his findings, Aegis would be over.',
    'Neel remembers Aditya warning that if something connected to Aegis became public, "everything changes."',
    "Teesha claims Aditya had discovered something about the project's true purpose.",
  ],
  questions: [
    {
      preface: 'The question is no longer simply:',
      text: 'Who had a reason to dislike Aditya?',
    },
    {
      preface: 'The more important question becomes:',
      text: 'What did Aditya discover about Project Aegis that made him—and potentially others—afraid of what Abhinandan might expose?',
    },
  ],
}
