export const CHAPTER_TRAVEL = 0.5;
export const FINAL_RUNWAY = 0.28;
export const CHAPTER_CENTER = 0.48;

export function chapterCenter(index: number, count: number) {
  return ((index + CHAPTER_CENTER) * CHAPTER_TRAVEL) / (count * CHAPTER_TRAVEL + FINAL_RUNWAY);
}

/** Return the next center in the input direction, including the first arrival. */
export function nextChapter(progress: number, direction: number, count: number) {
  const coordinate = progress * (count * CHAPTER_TRAVEL + FINAL_RUNWAY) / CHAPTER_TRAVEL - CHAPTER_CENTER;
  const index = direction > 0 ? Math.floor(coordinate + 0.02) + 1 : Math.ceil(coordinate - 0.02) - 1;
  return index >= 0 && index < count ? index : null;
}

/** Direct mapping also supports native jumps and semantic history restoration. */
export function chapterPosition(progress: number, index: number, count: number, distance: number) {
  const local = (progress * (count * CHAPTER_TRAVEL + FINAL_RUNWAY)) / CHAPTER_TRAVEL - index;
  const ease = (value: number) => value * value * (3 - 2 * value);
  const entryEnd = CHAPTER_CENTER - 0.2;
  const exitStart = CHAPTER_CENTER + 0.2;

  if (local <= 0) return -distance;
  if (local < entryEnd) return -distance * (1 - ease(local / entryEnd));
  if (local <= exitStart) return 0;
  if (index === count - 1) return 0;
  if (local < 1) return distance * ease((local - exitStart) / (1 - exitStart));
  return distance;
}

export function visibleChapter(progress: number, count: number) {
  const index = Math.floor((progress * (count * CHAPTER_TRAVEL + FINAL_RUNWAY)) / CHAPTER_TRAVEL);
  return progress > 0 ? Math.min(count - 1, index) : -1;
}
