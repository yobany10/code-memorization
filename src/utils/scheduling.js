import dayjs from 'dayjs';

// SM-2 algorithm implementation
// progress: { easeFactor, interval, repetitions, dueAt }
export function scheduleSM2(progress, quality) {
  // quality: 0-5 where 5 is perfect recall
  const now = dayjs();
  const p = { easeFactor: 2.5, interval: 0, repetitions: 0, ...progress };

  if (quality < 3) {
    // Reset on failure
    p.repetitions = 0;
    p.interval = 1;
  } else {
    if (p.repetitions === 0) {
      p.interval = 1;
      p.repetitions = 1;
    } else if (p.repetitions === 1) {
      p.interval = 6;
      p.repetitions = 2;
    } else {
      p.interval = Math.round(p.interval * p.easeFactor);
      p.repetitions += 1;
    }
  }

  // Update EF
  p.easeFactor = p.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (p.easeFactor < 1.3) p.easeFactor = 1.3;

  p.dueAt = now.add(p.interval, 'day').toISOString();
  p.updatedAt = now.toISOString();
  return p;
}

// Simple Leitner: boxes 1..5, wrong -> 1, right -> min(5, box+1); intervals by box
const BOX_INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 };

export function scheduleLeitner(progress, correct) {
  const now = dayjs();
  const p = { box: 1, ...progress };
  if (correct) p.box = Math.min(5, (p.box || 1) + 1);
  else p.box = 1;
  const interval = BOX_INTERVALS[p.box] || 1;
  return { ...p, dueAt: now.add(interval, 'day').toISOString(), updatedAt: now.toISOString() };
}

export function isDue(progress) {
  if (!progress?.dueAt) return true;
  return dayjs(progress.dueAt).isBefore(dayjs().add(1, 'minute'));
}
