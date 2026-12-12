import { SECTION_IDS, type SectionId } from '../data/sections';

/**
 * Steps forward or backward through registered portfolio sections for wheel/scroll navigation.
 */
export function stepSection(current: SectionId, delta: 1 | -1): SectionId {
  const index = SECTION_IDS.indexOf(current);
  if (index === -1) return 'hub';

  const nextIndex = Math.max(0, Math.min(SECTION_IDS.length - 1, index + delta));
  return SECTION_IDS[nextIndex];
}
