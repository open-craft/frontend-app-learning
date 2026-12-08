/**
 * PROTOTYPE ONLY. Native mount of the shared problem renderer.
 *
 * This is the native adapter: it is the only place on this side that knows a
 * transport. It reads the first view from the prototype bridge handler on the
 * LMS, submits the check to the same existing handler route the iframe AJAX
 * uses, and renders the shared `ProblemRenderer` with view data and callbacks
 * only.
 *
 * Auth and access are the LMS's own: the session cookie the site already has
 * (the request is same-site, cross-origin, so the LMS dev CORS settings carry it
 * with credentials) and the CSRF token the bridge returns, so the standard
 * Django CSRF check still runs. No new endpoint, no bypass.
 */
import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { Alert } from '@openedx/paragon';
import { getSiteConfig } from '@openedx/frontend-base';
import { ProblemRenderer, type ProblemView } from '@opencraft/proto-problem-renderer';
import '@opencraft/proto-problem-renderer/dist/problem-renderer.css';

import {
  checkHandler, optInProblemUsageKey, readHandler, resetHandler,
} from './constants';

interface ReadPayload {
  schema: string;
  react_view: ProblemView;
  csrf_token: string;
}

interface CheckPayload {
  react_view?: ProblemView;
  success?: string | boolean;
  msg?: string;
}

const KNOWN_SUCCESS = ['correct', 'incorrect', 'submitted', 'partially-correct'];

const handlerUrl = (courseId: string, handler: string) => (
  `${getSiteConfig().lmsBaseUrl}/courses/${courseId}/xblock/${optInProblemUsageKey}/handler/${handler}`
);

interface NativeProblemProps {
  courseId: string;
  onLoaded?: () => void;
}

const NativeProblem = ({ courseId, onLoaded }: NativeProblemProps) => {
  const [view, setView] = useState<ProblemView | null>(null);
  const [csrfToken, setCsrfToken] = useState('');
  const [busy, setBusy] = useState<'' | 'check' | 'reset'>('');
  const [error, setError] = useState('');
  // The slot rebuilds props as the page renders; read once per problem, not per callback identity.
  const onLoadedRef = useRef(onLoaded);
  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  const read = useCallback(async () => {
    setError('');
    try {
      const response = await fetch(handlerUrl(courseId, readHandler), {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload: ReadPayload = await response.json();
      setView(payload.react_view);
      setCsrfToken(payload.csrf_token);
      if (onLoadedRef.current) {
        onLoadedRef.current();
      }
    } catch (requestError) {
      setError(`Could not load the problem: ${(requestError as Error).message}`);
    }
  }, [courseId]);

  useEffect(() => {
    read();
  }, [read]);

  const post = useCallback(async (
    handler: string,
    fields: Record<string, string>,
    busyLabel: 'check' | 'reset',
  ) => {
    if (!view) {
      return;
    }
    setBusy(busyLabel);
    setError('');
    try {
      const response = await fetch(handlerUrl(courseId, handler), {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-CSRFToken': csrfToken,
        },
        body: new URLSearchParams({ react_view: '1', ...fields }).toString(),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload: CheckPayload = await response.json();
      if (payload.react_view) {
        setView(payload.react_view);
      }
      if (typeof payload.success === 'string' && !KNOWN_SUCCESS.includes(payload.success)) {
        setError(payload.success);
      } else if (payload.success === false) {
        setError(payload.msg || 'CAPA rejected the action.');
      }
    } catch (requestError) {
      setError(`Request failed: ${(requestError as Error).message}`);
    } finally {
      setBusy('');
    }
  }, [courseId, csrfToken, view]);

  if (!view) {
    return (
      <div className="proto-problem-native" data-testid="proto-problem-native">
        {error
          ? <Alert variant="danger">{error}</Alert>
          : <div data-testid="proto-problem-loading">Loading problem…</div>}
      </div>
    );
  }

  return (
    <div className="proto-problem-native" data-testid="proto-problem-native">
      <ProblemRenderer
        view={view}
        busy={busy}
        error={error}
        onSubmit={(answer) => post(checkHandler, answer, 'check')}
        onReset={() => post(resetHandler, {}, 'reset')}
      />
    </div>
  );
};

export default NativeProblem;
