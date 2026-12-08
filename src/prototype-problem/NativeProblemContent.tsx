/**
 * PROTOTYPE ONLY. The unit content slot widget: the opted-in unit renders the
 * native problem; every other unit keeps the default content, untouched.
 */
import type { UnitContentSlotProps } from '@src/slots/UnitContentSlot';
import ContentIFrame from '@src/courseware/course/sequence/Unit/ContentIFrame';

import NativeProblem from './NativeProblem';
import { optInUnitId } from './constants';

const NativeProblemContent = (props: UnitContentSlotProps) => {
  if (props.unitId !== optInUnitId) {
    return <ContentIFrame {...props} id={props.unitId} />;
  }
  return <NativeProblem courseId={props.courseId} onLoaded={props.onLoaded} />;
};

export default NativeProblemContent;
