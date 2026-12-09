/**
 * PROTOTYPE ONLY. A thin site app: one route, no slots.
 *
 * The route is chromeless through `providesChromelessRolesId`, so the page the
 * block embeds is just the problem - no site header, footer or course chrome.
 * Nothing is replaced, so every other route on the site is unchanged.
 */
import { App, providesChromelessRolesId } from '@openedx/frontend-base';

import ProblemApp from './ProblemApp';
import { problemAppId, problemAppPath, problemAppRoleId, problemAppRouteId } from './constants';

const app: App = {
  appId: problemAppId,
  routes: [
    {
      id: problemAppRouteId,
      path: problemAppPath,
      handle: { roles: [problemAppRoleId] },
      element: <ProblemApp />,
    },
  ],
  provides: {
    [providesChromelessRolesId]: [problemAppRoleId],
  },
};

export default app;
