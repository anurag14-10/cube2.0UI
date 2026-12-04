/** UI strings. Brain content is not translated here: it shows as the brain holds it. */

/** The app is English only. */
export type Lang = "en";

export function isLang(value: unknown): value is Lang {
  return value === "en";
}

const en = {
  tagline: "Shared infrastructure for AI Adoption Companions",
  viewingAs: "Viewing as",
  noSignIn: "No sign-in yet: pick who you are",
  aiTag: "AI",
  aiMemberOf: (team: string) => `AI member of the ${team} team`,
  whatICanDo: "What I can do for you",
  jobsDependOnRole: "Jobs shown depend on your role.",
  team: (team: string) => `${team} team`,
  noPeopleYet: "No people have joined this team in Cube yet.",
  avatarLegend: "Round avatars are people; a square with an AI tag is the AI member.",
  askPlaceholder: (name: string) => `Ask ${name}, or pick a job`,
  send: "Send",
  stop: "Stop",
  speak: "Speak instead",
  listening: "Listening…",
  working: "Working",
  sources: "Sources",
  notDocumented: "Not documented",
  yourJourney: "Journey",
  stage: "Stage",
  status: "Status",
  lived: "Jobs with a job record",
  notYetRecorded: "Jobs in the use case with no job record yet",
  organisations: "Organisations",
  whatRemembers: (name: string) => `What ${name} remembers`,
  memoryOff: "Your conversations are saved on this computer, so you can come back to them. Nothing else about you is remembered yet.",
  seeHowTalks: (name: string) => `How ${name} talks to you`,
  greeting: (name: string) => `${name} is ready.`,
  intro: "Pick a job, or ask in your own words. Every answer says where it comes from and what is not documented.",
  modelLabel: "Model",
  harness: "Answers come from the Cube 2.0 brain.",
  newChat: "New conversation",
  companionsTitle: "Meet the companions of the 100 Pathways collective",
  companionsLead:
    "Each companion is an AI member of an initiative team. Pick who you are and start; the jobs offered follow from your role.",
  talkTo: (name: string) => `Talk to ${name}`,
  setUpTeam: "Set up a team",
  setUpTeamLead: "Bring your team onto Cube, add your people, and give your AI member a name.",
  yourTeamsCompanion: "Your team's companion",
  anyInitiative: "Any initiative in the collective",
  surfaces: "Other ways in",
  surfaceDecision: "Decision card (Collector)",
  surfaceHome: "Web workspace",
  back: "Back",
  share: "Share",
  listen: "Listen",
  copied: "Copied",
  tellTeam: "Tell the team it's happening",
  notSavedYet: "Saving comes later: nothing on this page is stored.",
  brainMissing: "The Cube 2.0 brain was not found. Set BRAIN_PATH in .env.local.",
  apiDown: "Chat is off: the server could not be reached.",
  chatOff: "Chat is off",
  recent: "Recent conversations",
  noRecent: "No saved conversations yet. Your questions and answers will appear here.",
  openConversation: "Open",
  deleteConversation: "Delete conversation",
  questions: (n: number) => (n === 1 ? "1 question" : `${n} questions`),
  retry: "Try again",
  copy: "Copy",
  stopped: "Stopped",
  jumpToLatest: "Jump to latest",
  loadingConversation: "Opening the conversation…",
  conversationMissing: "That conversation was not found. Starting a new one.",
  startWith: "Start with a job",
  enterHint: "Enter to send · Shift+Enter for a new line",
  changeRole: "Change role",
  basedOn: "Based on",
  speakOrType: "Speak, or type",
  decisionTitle: "Decision card",
  decisionLead: (name: string) => `Pick an open job and ${name} drafts the decision you need to take.`,
  decisionPick: "Which job needs a decision?",
  decisionMake: "Draft the decision card",
  decisionRecorded: "Recording your choice comes later; for now this card is a draft.",
  howTalks: "How the conversation adapts",
  howTalksLead: (name: string) =>
    `${name}'s character stays the same for everyone. How much it says, which words it uses and what it leads with come from your persona in the brain.`,
  register: "Register",
  answerShape: "Answer shape",
  leadWith: "Leads with",
  avoidTerms: "Words it avoids with you",
  wantsToSee: "What it adds for you",
  offerNext: "What it offers next",
  confidence: "Confidence in this persona",
  fromPersona: (slug: string) => `From personas/${slug}.md in the brain.`,
};

type Dict = typeof en;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function t(_lang: Lang = "en"): Dict {
  return en;
}
