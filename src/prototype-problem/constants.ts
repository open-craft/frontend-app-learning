/**
 * PROTOTYPE ONLY (throwaway branch `prototype/problem-native-adapter`).
 *
 * The one opted-in unit and the one opted-in problem. Everything else keeps the
 * default content of the unit content slot, which is `ContentIFrame`.
 */
export const prototypeProblemAppId = 'org.opencraft.prototype.app.learning.problemRenderer';
export const prototypeProblemWidgetId = 'org.opencraft.prototype.widget.learning.problemRenderer.v1';

export const optInUnitId = 'block-v1:ParagonProto+RoundTrip+2026_11_24+type@vertical+block@vertical1';
export const optInProblemUsageKey = 'block-v1:ParagonProto+RoundTrip+2026_11_24+type@problem+block@problem1';

// Both are the LMS's existing xblock handler route (lms/urls.py, `xblock_handler`).
export const readHandler = 'problem_react_view';
export const checkHandler = 'xmodule_handler/problem_check';
export const resetHandler = 'xmodule_handler/problem_reset';
