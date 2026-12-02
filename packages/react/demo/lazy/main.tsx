import { Component, StrictMode, Suspense, lazy, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

const DeferredWidget = lazy(() => import('./DeferredWidget'));

class LoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? (
      <p role="alert">
        Docs could not load. <button onClick={() => location.reload()}>Reload page</button>
      </p>
    ) : (
      this.props.children
    );
  }
}

function DocsHelp() {
  const [activated, setActivated] = useState(false);

  return (
    <>
      <button id="docs-help" type="button" onClick={() => setActivated(true)}>
        Ask docs
      </button>
      {activated && (
        <LoadBoundary>
          <Suspense
            fallback={
              <p>
                <output>Loading docs…</output>
              </p>
            }
          >
            <DeferredWidget />
          </Suspense>
        </LoadBoundary>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DocsHelp />
  </StrictMode>
);
