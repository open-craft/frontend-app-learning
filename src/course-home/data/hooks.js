/* eslint-disable import/prefer-default-export */
import { useContext, useEffect } from 'react';
import { AppContext } from '@edx/frontend-platform/react';
import { SELECTED_THEME_VARIANT_KEY } from '@edx/frontend-platform/react/constants';

import { useModel } from '../../generic/model-store';

/**
 * Applies the course-specific Paragon theme variant (if any) from the course home metadata.
 * @param {string} courseId
 */
export const useCourseTheme = (courseId) => {
  const { courseThemeVariant: themeVariant } = useModel('courseHomeMeta', courseId);
  const { paragonTheme } = useContext(AppContext);

  useEffect(() => {
    if (courseId && themeVariant && paragonTheme) {
      // TODO: remove the hack to save and restore the theme variant once fixed in paragon.
      const oldThemeVariant = window.localStorage.getItem(SELECTED_THEME_VARIANT_KEY);
      paragonTheme.setThemeVariant(themeVariant);
      if (oldThemeVariant) {
        window.localStorage.setItem(SELECTED_THEME_VARIANT_KEY, oldThemeVariant);
      }
    }
  }, [courseId, themeVariant]);
};
