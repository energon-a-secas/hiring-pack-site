// The pack's words, and nothing about the page. A rating nobody entered is
// null, never a middle value, and a category with no written evidence says so:
// the pack repeats what the interviewer recorded and draws no conclusion.

export const CATEGORIES = [
  { id: 'comm', name: 'Communication & Clarity' },
  { id: 'story', name: 'Story Consistency' },
  { id: 'tech', name: 'Technical Credibility' },
  { id: 'own', name: 'Ownership & Accountability' },
  { id: 'solve', name: 'Problem-Solving & Pressure' },
  { id: 'vibe', name: 'Working Together' }
];

const LABELS = { 1: 'Concern', 2: 'Below the bar', 3: 'Meets the bar', 4: 'Strong', 5: 'Excellent' };

const FOLLOW_UP = {
  comm: 'Ask for a recent example of explaining a complex decision to a non-technical stakeholder.',
  story: 'Return to a project from earlier in the interview and ask for one new detail.',
  tech: 'Pick a tool they rated highly and ask about a time it failed in production.',
  own: 'Ask which decisions in their last project were theirs and which were the team\'s.',
  solve: 'Change a constraint halfway through a problem and ask how the approach changes.',
  vibe: 'Set up a short call with a future teammate about how they like to work.'
};

export const EXAMPLE = {
  name: 'Sample Candidate',
  role: 'Senior Platform Engineer',
  notes: 'Second interview should go deeper on incident ownership.',
  ratings: { comm: 4, story: 3, tech: 4, own: 2, solve: 3, vibe: null },
  evidence: {
    comm: 'Explained the queue migration in two minutes, then again for a finance audience.',
    story: 'Dates matched the resume. Team size changed from four to six between answers.',
    tech: 'Described how the retry storm started and the backoff they added.',
    own: 'Said "we" throughout. Could not name a decision that was theirs.',
    solve: '',
    vibe: ''
  }
};

const rated = form => CATEGORIES.filter(c => form.ratings[c.id]);
const supported = form => rated(form).filter(c => form.evidence[c.id]);

/** The line above the pack: what it rests on, or what it is waiting for. */
export function packStatus(form) {
  const n = rated(form).length;
  if (!n) return 'Not assessed. Rate at least one category to build a pack.';
  const missing = n - supported(form).length;
  return `Built from ${n} of ${CATEGORIES.length} categories.` +
    (missing ? ` ${missing} ${missing === 1 ? 'rating has' : 'ratings have'} no evidence written down.` : '');
}

/** The pack as text, or '' while nothing has been rated. */
export function buildPack(form) {
  const done = rated(form);
  if (!done.length) return '';
  const lines = [
    `# Hiring Pack: ${form.name || 'Unnamed candidate'}`,
    `Role: ${form.role || 'not given'}`,
    `Rated: ${done.length} of ${CATEGORIES.length} categories`
  ];
  if (form.sample) lines.splice(1, 0, 'EXAMPLE: invented candidate, not a real assessment');

  lines.push('', '## Ratings and evidence');
  done.forEach(c => {
    const n = form.ratings[c.id];
    lines.push(`- ${c.name}: ${n} of 5, ${LABELS[n].toLowerCase()}`);
    lines.push(`  Evidence: ${form.evidence[c.id] || 'none written down'}`);
  });

  const open = CATEGORIES.filter(c => !form.ratings[c.id]);
  if (open.length) lines.push('', '## Not assessed', ...open.map(c => `- ${c.name}`));

  const ask = CATEGORIES.filter(c => !form.ratings[c.id] || form.ratings[c.id] <= 3 || !form.evidence[c.id]);
  if (ask.length) lines.push('', '## Questions for the next conversation', ...ask.map(c => `- ${c.name}: ${FOLLOW_UP[c.id]}`));

  if (form.notes) lines.push('', '## Interviewer notes', form.notes);
  lines.push('', '## Before deciding', 'These are one interviewer\'s ratings, not a validated measure. Compare them with the other interviewers\' notes; a person makes the decision.');
  return lines.join('\n');
}
