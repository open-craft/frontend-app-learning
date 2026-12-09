/**
 * PROTOTYPE ONLY (throwaway branch `prototype/problem-app-iframe`).
 *
 * One child page for one problem block. The page has no LMS credentials of its
 * own: it receives its view from, and sends its actions to, the block's bridge on
 * the LMS page through `postMessage`.
 */

// frontend-base app/route/widget ids and the one role that makes this route
// chromeless (no site header or footer inside the iframe).
export const problemAppId = 'org.opencraft.prototype.app.learning.problemApp';
export const problemAppRouteId = 'org.opencraft.prototype.route.learning.problemApp';
export const problemAppRoleId = 'org.opencraft.prototype.role.learning.problemApp';

// The child page's path in the Learning site. Boring on purpose: it is a route,
// not a unit slot, so nothing else on the site changes.
export const problemAppPath = 'proto/problem';

// Query parameter the block adds to the iframe URL: the exact origin of the page
// that embeds this one. Used to validate incoming messages and to address replies.
export const parentOriginParam = 'parentOrigin';

export const MESSAGE_PREFIX = 'problem-iframe:';
export const MESSAGE_READY = `${MESSAGE_PREFIX}ready`;
export const MESSAGE_VIEW = `${MESSAGE_PREFIX}view`;
export const MESSAGE_ERROR = `${MESSAGE_PREFIX}error`;
export const MESSAGE_RESIZE = `${MESSAGE_PREFIX}resize`;
export const MESSAGE_SUBMIT = `${MESSAGE_PREFIX}submit`;
export const MESSAGE_RESET = `${MESSAGE_PREFIX}reset`;
