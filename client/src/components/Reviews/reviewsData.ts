export interface ReviewEntry {
  text: string;
  author: string;
}

export const reviewsData: ReviewEntry[] = [
  {
    text: 'ANVAY Web3 was genuinely so fun. Plus the workshops actually helped me build my first proper project instead of just watching tutorials.',
    author: 'Aditi',
  },
  {
    text: 'Super chill seniors, you can literally ask any doubt without feeling awkward. Always end up learning something useful.',
    author: 'Snehal',
  },
  {
    text: 'Came in knowing barely any coding, ended up building a full project with my friends for a hackathon. Way less intimidating than I thought.',
    author: 'Tanvi',
  },
  {
    text: "Glad the sessions aren't just boring PPTs. You actually code along, break stuff, and leave with something working on GitHub.",
    author: 'Riya',
  },
  {
    text: "Honestly the most fun tech events on campus. Good vibes, well-organized, and you don't get bored halfway through.",
    author: 'Meera',
  },
  {
    text: 'Great place if you want to explore Web Dev, Cloud, or AI at your own pace. Everyone here is genuinely helpful.',
    author: 'Purva',
  },
];

const CUSTOM_NOTES_STORAGE_KEY = 'mlsc-reviews-custom-notes-v1';

export function loadCustomNotes(): ReviewEntry[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ReviewEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ReviewEntry).text === 'string' &&
        typeof (item as ReviewEntry).author === 'string' &&
        (item as ReviewEntry).text.trim().length > 0 &&
        (item as ReviewEntry).author.trim().length > 0,
    );
  } catch {
    return [];
  }
}

export function saveCustomNotes(notes: ReviewEntry[]): void {
  try {
    window.localStorage.setItem(CUSTOM_NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
