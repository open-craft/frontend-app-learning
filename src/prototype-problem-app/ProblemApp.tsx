/**
 * PROTOTYPE ONLY. The child page: the shared renderer, plus the little transport
 * it needs as an iframe.
 *
 * Trust boundary, deliberately narrow:
 * - this page holds no LMS cookie, CSRF token or URL. It cannot submit anything on
 *   its own, so a page that frames it gains nothing;
 * - it only accepts messages whose `source` is its own parent window and whose
 *   origin matches the `parentOrigin` the block put in this page's URL;
 * - it only asks its parent to act, with the answer the learner picked. Everything
 *   else - grading, saved answers, attempts - is decided by CAPA on the LMS and
 *   comes back as a new view.
 */
import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { Alert, Container } from '@openedx/paragon';
import { ProblemRenderer, type ProblemView } from '@opencraft/proto-problem-renderer';
import '@opencraft/proto-problem-renderer/dist/problem-renderer.css';

import {
  MESSAGE_ERROR,
  MESSAGE_READY,
  MESSAGE_RESET,
  MESSAGE_RESIZE,
  MESSAGE_SUBMIT,
  MESSAGE_VIEW,
  parentOriginParam,
} from './constants';

interface ParentMessage {
  type?: string;
  view?: ProblemView;
  message?: string;
}

const ProblemApp = () => {
  const [view, setView] = useState<ProblemView | null>(null);
  const [busy, setBusy] = useState<'' | 'check' | 'reset'>('');
  const [error, setError] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const framed = window.parent !== window;
  const [parentOrigin] = useState(
    () => new URLSearchParams(window.location.search).get(parentOriginParam) || '',
  );

  // Replies go to the exact parent origin when the block supplied one; a bare page
  // (opened on its own) has nobody to answer, so it stays quiet.
  const postToParent = useCallback((message: Record<string, unknown>) => {
    if (!framed) {
      return;
    }
    window.parent.postMessage(message, parentOrigin || '*');
  }, [framed, parentOrigin]);

  useEffect(() => {
    if (!framed) {
      return undefined;
    }
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) {
        return;
      }
      if (parentOrigin && event.origin !== parentOrigin) {
        return;
      }
      const data = event.data as ParentMessage | null;
      if (!data || typeof data !== 'object') {
        return;
      }
      if (data.type === MESSAGE_VIEW && data.view) {
        setView(data.view);
        setBusy('');
        setError('');
      } else if (data.type === MESSAGE_ERROR) {
        setBusy('');
        setError(String(data.message || 'The LMS page rejected the action.'));
      }
    };
    window.addEventListener('message', onMessage);
    // The bridge answers this with the server-built view for this learner.
    postToParent({ type: MESSAGE_READY });
    return () => window.removeEventListener('message', onMessage);
  }, [framed, parentOrigin, postToParent]);

  // The block sizes the iframe to this page: report the rendered height whenever
  // the view or the available width changes what it needs.
  useEffect(() => {
    const element = rootRef.current;
    if (!element || !framed) {
      return undefined;
    }
    let frame = 0;
    const report = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        postToParent({ type: MESSAGE_RESIZE, height: Math.ceil(element.getBoundingClientRect().height) });
      });
    };
    const observer = new ResizeObserver(report);
    observer.observe(element);
    report();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [framed, postToParent, view]);

  const onSubmit = useCallback((answer: Record<string, string>) => {
    setBusy('check');
    setError('');
    postToParent({ type: MESSAGE_SUBMIT, answer });
  }, [postToParent]);

  const onReset = useCallback(() => {
    setBusy('reset');
    setError('');
    postToParent({ type: MESSAGE_RESET });
  }, [postToParent]);

  return (
    <div className="proto-problem-app" ref={rootRef} data-testid="proto-problem-app">
      <Container className="py-4">
        {!framed && (
          <Alert variant="info" data-testid="proto-problem-app-unframed">
            This is the problem app. Open it from a learner unit; it has no data of its own.
          </Alert>
        )}
        {view ? (
          <ProblemRenderer
            view={view}
            busy={busy}
            error={error}
            onSubmit={onSubmit}
            onReset={onReset}
          />
        ) : (
          error
            ? <Alert variant="danger" data-testid="proto-problem-app-error">{error}</Alert>
            : <div data-testid="proto-problem-app-loading">Loading problem…</div>
        )}
      </Container>
    </div>
  );
};

export default ProblemApp;
