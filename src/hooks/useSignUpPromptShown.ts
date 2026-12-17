import { useEffect } from 'react';
import { analytics } from '../utils/analytics';

// Placements already reported this page load. Prompts remount whenever their
// screen re-renders, which inflated sign_up_prompt_shown ~4x per view.
const reportedPlacements = new Set<string>();

/** Reports a sign-up prompt once per page load while `visible`. */
export function useSignUpPromptShown(placement: string, visible: boolean) {
  useEffect(() => {
    if (!visible || reportedPlacements.has(placement)) return;
    reportedPlacements.add(placement);
    analytics.signUpPromptShown(placement);
  }, [visible, placement]);
}
