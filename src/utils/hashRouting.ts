import { SECTION_IDS, type SectionId } from '../data/sections';

/**
 * Type guard verifying whether a string corresponds to a registered portfolio section ID.
 */
export function isValidSection(value: string): value is SectionId {
  return (SECTION_IDS as readonly string[]).includes(value);
}

/**
 * Extracts a valid SectionId from a URL hash string, defaulting to 'hub'.
 */
export function parseSectionFromHash(hash: string): SectionId {
  const normalized = hash.replace(/^#\/?/, '').trim().toLowerCase();
  return isValidSection(normalized) ? normalized : 'hub';
}

/**
 * Formats a SectionId for URL hash updates. Hub clears the hash to keep the root URL clean.
 */
export function formatSectionHash(section: SectionId): string {
  return section === 'hub' ? '' : `#${section}`;
}
