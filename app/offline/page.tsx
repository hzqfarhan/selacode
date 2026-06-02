'use client';

export default function OfflinePage() {
  return (
    <main className="shell">
      <section className="card" style={{ textAlign: 'center' }}>
        <h1 style={{ marginTop: 0 }}>You&apos;re offline</h1>
        <p className="muted">SelaCode works offline, but this page hasn&apos;t been cached yet. Reconnect once to install the app shell.</p>
        <button type="button" onClick={() => location.reload()} className="primary">Retry</button>
      </section>
    </main>
  );
}
