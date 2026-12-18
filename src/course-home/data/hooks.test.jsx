import { AppContext } from '@edx/frontend-platform/react';
import { SELECTED_THEME_VARIANT_KEY } from '@edx/frontend-platform/react/constants';
import { configureStore } from '@reduxjs/toolkit';
import { renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';

import { reducer as modelsReducer, addModel } from '../../generic/model-store';
import { useCourseTheme } from './hooks';

describe('useCourseTheme', () => {
  const courseId = 'course-v1:edX+DemoX+Demo_Course';
  const mockSetThemeVariant = jest.fn((val) => localStorage.setItem(SELECTED_THEME_VARIANT_KEY, val));

  beforeEach(() => {
    mockSetThemeVariant.mockClear();
    localStorage.setItem(SELECTED_THEME_VARIANT_KEY, 'default');
  });
  afterEach(() => {
    localStorage.clear();
  });

  const buildWrapper = (courseThemeVariant) => {
    const store = configureStore({ reducer: { models: modelsReducer } });
    store.dispatch(addModel({
      modelType: 'courseHomeMeta',
      model: { id: courseId, courseThemeVariant },
    }));
    const appContext = { paragonTheme: { setThemeVariant: mockSetThemeVariant } };
    // eslint-disable-next-line react/prop-types
    return function Wrapper({ children }) {
      return (
        <Provider store={store}>
          <AppContext.Provider value={appContext}>{children}</AppContext.Provider>
        </Provider>
      );
    };
  };

  it.each(['theme1', 'dark'])('should apply the course theme variant %s', async (variant) => {
    renderHook(() => useCourseTheme(courseId), { wrapper: buildWrapper(variant) });
    await waitFor(() => expect(mockSetThemeVariant).toHaveBeenCalledWith(variant));
    expect(localStorage.getItem(SELECTED_THEME_VARIANT_KEY)).toEqual('default');
  });

  it.each([null, ''])('should not apply any course theme if not set (%p)', (variant) => {
    renderHook(() => useCourseTheme(courseId), { wrapper: buildWrapper(variant) });
    expect(mockSetThemeVariant).not.toHaveBeenCalled();
  });
});
