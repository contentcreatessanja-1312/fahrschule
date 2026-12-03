/**
 * Erzeugt einen realistischen Lernstand für Store-Screenshots: zwei Wochen Lernen,
 * ein paar Simulationen. Nutzt nur die echte Logik aus @fahrschule/core.
 * Aufruf: npx vite-node tools/store/seed.ts > /tmp/state.json
 */
import { bank } from '../../packages/content/src/index';
import {
  buildExam, completeOnboarding, completeSession, dayNumberFromDate, gradeExam, newLearnerState, recordAnswer,
  recordExam, seededRng, selectQuestions, serializeState, type Answer, type LearnerState, type Question
} from '../../packages/core/src/index';

const rng = seededRng(42);
const DAY = 86_400_000;
const today = dayNumberFromDate(new Date());

const correctAnswer = (q: Question): Answer =>
  q.format === 'choice' ? { kind: 'choice', selected: q.options.filter((o) => o.correct).map((o) => o.id) } : { kind: 'number', raw: String(q.answer.value) };
const wrongAnswer = (q: Question): Answer =>
  q.format === 'choice' ? { kind: 'choice', selected: q.options.filter((o) => !o.correct).slice(0, 1).map((o) => o.id) } : { kind: 'number', raw: String(q.answer.value + 7) };

let s: LearnerState = completeOnboarding(newLearnerState(), {
  name: 'Lea', examDate: null, dailyGoal: 20, rhythm: 'kurz', motivation: 'sammeln', experience: 'grundlagen', leaderboardOptIn: false
});

for (let d = 13; d >= 0; d--) {
  const day = today - d;
  const base = Date.now() - d * DAY - 3 * 3600_000;
  const skill = 0.62 + (13 - d) * 0.025; // wird jeden Tag besser
  for (let round = 0; round < 2; round++) {
    const qs = selectQuestions(bank, s.progress, { mode: 'adaptive', size: 12, day, rng });
    let correct = 0; const wrong: string[] = [];
    qs.forEach((q, i) => {
      const ok = rng() < skill;
      if (ok) correct++; else wrong.push(q.id);
      s = recordAnswer(s, bank, q, ok, 5000 + Math.floor(rng() * 9000), day, base + round * 900_000 + i * 20_000).state;
    });
    s = completeSession(s, bank, { answered: qs.length, correct, wrongQuestionIds: wrong, durationSec: 240, endReason: null }, day, base + round * 900_000 + 300_000).state;
  }
  if (d % 4 === 1) {
    const qs = buildExam(bank, rng);
    const errRate = d > 6 ? 0.25 : 0.08;
    const grade = gradeExam(qs.map((q) => ({ question: q, answer: rng() < errRate ? wrongAnswer(q) : correctAnswer(q) })));
    s = recordExam(s, bank, { grade, questions: qs, timesMs: qs.map(() => 20_000), durationSec: 1500, endReason: null }, day, base + 3_600_000).state;
  }
}
process.stdout.write(serializeState(s));
