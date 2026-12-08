/**
 * PROTOTYPE ONLY. One widget operation: REPLACE the default content of the unit
 * content slot. Unlike the README example this gates itself on the unit, so it is
 * declared once in the dev site config and every other unit is unchanged.
 */
import { App, WidgetOperationTypes } from '@openedx/frontend-base';

import { unitContentSlotId } from '@src/slots/UnitContentSlot';

import NativeProblemContent from './NativeProblemContent';
import { prototypeProblemAppId, prototypeProblemWidgetId } from './constants';

const app: App = {
  appId: prototypeProblemAppId,
  slots: [
    {
      slotId: unitContentSlotId,
      id: prototypeProblemWidgetId,
      op: WidgetOperationTypes.REPLACE,
      relatedId: 'defaultContent',
      component: NativeProblemContent,
    },
  ],
};

export default app;
