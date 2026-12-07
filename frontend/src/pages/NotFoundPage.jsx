import { Link } from 'react-router-dom';

export function NotFoundPage({ user }) {
  const homePath = !user ? '/login' : user.role === 'admin' ? '/admin' : '/profile';

  return (
    <main id="main-content" className="workspace-main" style={{ maxInlineSize: '42rem' }}>
      <section className="panel panel-pad" aria-labelledby="not-found-title">
        <div className="workspace-eyebrow">404 · Route Not Found</div>
        <h1 id="not-found-title" style={{ marginBlockEnd: '0.5rem' }}>
          Page not found
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBlockEnd: '1.25rem' }}>
          The page you requested does not exist or you do not have access to it.
        </p>
        <Link to={homePath} className="btn-primary link-btn">
          Go back to workspace
        </Link>
      </section>
    </main>
  );
}
