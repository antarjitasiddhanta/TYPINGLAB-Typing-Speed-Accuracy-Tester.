import { Passage, PassageCategory } from '../types/typing';

export const PASSAGE_CATEGORIES: PassageCategory[] = [
  'General English',
  'Technology',
  'Computer Science',
  'Artificial Intelligence',
  'Education',
  'Science',
  'Motivation',
  'Everyday Communication',
];

export const PASSAGES: Passage[] = [
  {
    id: 'gen-morning-routines',
    title: 'Quiet Morning Momentum',
    category: 'General English',
    difficulty: 'Beginner',
    text: 'A calm morning routine sets the tone for the entire day. When you begin with clear priorities instead of rushing through messages, your mind stays focused on meaningful work. Small habits practiced every single morning gradually build lasting confidence, steady energy, and better judgment.',
  },
  {
    id: 'gen-craft-of-reading',
    title: 'The Craft of Careful Reading',
    category: 'General English',
    difficulty: 'Intermediate',
    text: 'Reading well requires patience, curiosity, and a willingness to pause when an unfamiliar idea appears. Good writers choose every comma, pause, and metaphor deliberately. When we slow down enough to notice those subtle rhythms, ordinary paragraphs reveal sharper arguments and memorable clarity.',
  },
  {
    id: 'tech-browser-evolution',
    title: 'Modern Web Architecture',
    category: 'Technology',
    difficulty: 'Intermediate',
    text: 'Modern web browsers have evolved into remarkably capable application platforms. Today, a single browser tab can render crisp vector graphics, synthesize real-time audio, and persist structured user records locally without waiting on distant servers. Thoughtful engineering turns raw browser capabilities into fast, dependable tools.',
  },
  {
    id: 'tech-mechanical-keyboards',
    title: 'Precision Input Hardware',
    category: 'Technology',
    difficulty: 'Beginner',
    text: 'Every keystroke bridges human thought and digital expression. Tactile switches, balanced keycap profiles, and low-latency firmware help typists maintain a steady rhythm across long writing sessions. Comfort and consistency matter far more than flashy accessories when hours of focused work lie ahead.',
  },
  {
    id: 'tech-cloud-edge-latency',
    title: 'Latency and Responsiveness',
    category: 'Technology',
    difficulty: 'Advanced',
    text: 'Humans perceive interfaces as instantaneous when visual feedback arrives within roughly one hundred milliseconds. Reducing round-trip delays, avoiding layout thrashing, and precomputing state locally keep interactive tools responsive even under heavy load. Speed is not a cosmetic polish; it is fundamental usability.',
  },
  {
    id: 'cs-data-structures',
    title: 'Choosing the Right Structure',
    category: 'Computer Science',
    difficulty: 'Intermediate',
    text: 'Selecting an appropriate data structure often matters more than micro-optimizing a loop. Hash maps provide constant-time lookups by key, while balanced binary trees preserve sorted order for range queries. Understanding these trade-offs lets engineers write programs that stay clean, predictable, and scalable.',
  },
  {
    id: 'cs-pure-functions',
    title: 'Determinism in Software',
    category: 'Computer Science',
    difficulty: 'Advanced',
    text: 'Pure functions accept explicit arguments and return deterministic outputs without mutating hidden external state. Because their behavior depends solely on inputs, developers can test edge cases cleanly, reason about concurrency safely, and refactor complex calculation engines with confidence instead of guesswork.',
  },
  {
    id: 'ai-language-models',
    title: 'Patterns in Language Models',
    category: 'Artificial Intelligence',
    difficulty: 'Intermediate',
    text: 'Statistical language systems learn subtle relationships across billions of sentences, predicting likely continuations from surrounding context. While pattern recognition excels at drafting summaries and translating syntax, human judgment remains essential for verifying facts, setting ethical boundaries, and asking original questions.',
  },
  {
    id: 'ai-neural-optimization',
    title: 'Gradient Descent Intuition',
    category: 'Artificial Intelligence',
    difficulty: 'Advanced',
    text: 'Training a neural network resembles descending a foggy mountain range one measured step at a time. Each batch of examples estimates the local slope of the loss surface, nudging millions of weights toward lower error. Too large a step overshoots the valley; too small a step stalls progress.',
  },
  {
    id: 'edu-deliberate-practice',
    title: 'Principles of Deliberate Practice',
    category: 'Education',
    difficulty: 'Intermediate',
    text: 'Repetition alone rarely produces mastery unless it is paired with immediate feedback. Deliberate practice targets specific weaknesses, slows down difficult transitions, and measures accuracy before chasing speed. Whether learning piano scales or touch typing, precision always unlocks velocity over time.',
  },
  {
    id: 'edu-note-taking',
    title: 'Active Recall and Notes',
    category: 'Education',
    difficulty: 'Beginner',
    text: 'Copying slides word for word feels productive, yet passive transcription fades quickly from memory. Summarizing concepts in your own words forces the brain to organize ideas actively. A brief five-minute review at the end of each lesson strengthens retention far more than late-night cramming.',
  },
  {
    id: 'sci-earth-atmosphere',
    title: 'The Thin Protective Shield',
    category: 'Science',
    difficulty: 'Intermediate',
    text: 'Earth is wrapped in a delicate blanket of nitrogen, oxygen, and trace gases that regulates planetary temperature and shields living organisms from harsh radiation. High above the clouds, shifting pressure gradients drive global jet streams, shaping seasonal rainfall, ocean currents, and local weather patterns.',
  },
  {
    id: 'sci-cellular-energy',
    title: 'Cellular Power Stations',
    category: 'Science',
    difficulty: 'Advanced',
    text: 'Inside nearly every eukaryotic cell, mitochondria convert chemical energy from nutrients into adenosine triphosphate, the universal fuel for biological work. Through folded inner membranes and tightly coupled proton gradients, microscopic reactions power muscle contraction, nerve signaling, and tissue repair around the clock.',
  },
  {
    id: 'mot-steady-progress',
    title: 'Compounding Daily Effort',
    category: 'Motivation',
    difficulty: 'Beginner',
    text: 'Big goals often look intimidating when viewed all at once, yet nearly every meaningful achievement grows out of ordinary daily effort. Showing up for fifteen focused minutes today beats waiting for a mythical burst of inspiration next month. Progress rewards consistency long before it rewards perfection.',
  },
  {
    id: 'mot-resilience-mistakes',
    title: 'Learning Through Friction',
    category: 'Motivation',
    difficulty: 'Intermediate',
    text: 'Mistakes are diagnostic signals rather than verdicts on ability. Every mistyped character, missed note, or failed experiment points directly to the boundary of your current skill. When you treat errors as calm information instead of frustration, improvement becomes a steady, measurable process.',
  },
  {
    id: 'comm-clear-emails',
    title: 'Writing Respectful Updates',
    category: 'Everyday Communication',
    difficulty: 'Beginner',
    text: 'Clear messages save everyone time. Before sending an update, put the main conclusion in the first sentence, list any dates or next steps cleanly, and remove unnecessary filler. Colleagues appreciate concise writing because it respects their attention and prevents avoidable follow-up confusion.',
  },
  {
    id: 'comm-active-listening',
    title: 'Listening Without Interrupting',
    category: 'Everyday Communication',
    difficulty: 'Intermediate',
    text: 'Great conversations depend as much on attentive listening as on clever speaking. When someone finishes a thought, pausing for a single beat before replying shows genuine respect and often invites a more honest detail. People remember how clearly they felt heard long after exact words fade.',
  },
  {
    id: 'cs-clean-typography',
    title: 'Readability in Digital Tools',
    category: 'Computer Science',
    difficulty: 'Beginner',
    text: 'Good typography disappears so the reader can focus entirely on meaning. Generous line spacing, balanced contrast, and fixed-width numerals keep live analytics calm and scannable even as numbers change several times per second. Visual clarity is one of the quietest forms of engineering craft.',
  },
];

export function selectRandomPassage(
  passages: Passage[],
  options?: {
    excludeId?: string;
    category?: PassageCategory | 'All';
  }
): Passage {
  const category = options?.category ?? 'All';
  const poolByCategory =
    category === 'All'
      ? passages
      : passages.filter((p) => p.category === category);

  const usablePool = poolByCategory.length > 0 ? poolByCategory : passages;
  const nonRepeatingPool =
    options?.excludeId && usablePool.length > 1
      ? usablePool.filter((p) => p.id !== options.excludeId)
      : usablePool;

  const index = Math.floor(Math.random() * nonRepeatingPool.length);
  return nonRepeatingPool[index] ?? passages[0];
}
