import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDashboardStats } from '../services/dashboard.service';

const STAT_CARDS = [
  {
    key: 'totalReports',
    label: 'Total Reports',
    description: 'All lost and found submissions recorded',
    accent: 'navy',
  },
  {
    key: 'lostItems',
    label: 'Lost Items',
    description: 'Reports awaiting recovery by owners',
    accent: 'amber',
  },
  {
    key: 'foundItems',
    label: 'Found Items',
    description: 'Items handed in or spotted on campus',
    accent: 'sky',
  },
  {
    key: 'openReports',
    label: 'Open Reports',
    description: 'Active cases currently unresolved',
    accent: 'teal',
  },
  {
    key: 'returnedItems',
    label: 'Returned Items',
    description: 'Successfully returned to rightful owners',
    accent: 'emerald',
  },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchDashboardStats();
      setStats({
        totalReports: Number(data.totalReports) || 0,
        lostItems: Number(data.lostItems) || 0,
        foundItems: Number(data.foundItems) || 0,
        openReports: Number(data.openReports) || 0,
        returnedItems: Number(data.returnedItems) || 0,
      });
    } catch (err) {
      setError(err.message || 'Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="container page">
      <section className="hero">
        <div className="hero__content">
          <span className="eyebrow">Campus Portal</span>
          <h1 className="hero__title">Campus Lost &amp; Found Dashboard</h1>
          <p className="hero__subtitle">
            Report misplaced belongings, log items found around campus, and track recovery status in real time.
          </p>
          <div className="hero__actions">
            <Link to="/report" className="btn btn--primary btn--lg">
              Report Item
            </Link>
            <Link to="/items" className="btn btn--secondary btn--lg">
              Browse Items
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="stats-heading">
        <div className="section__header">
          <div>
            <h2 id="stats-heading" className="section__title">
              Live Portal Statistics
            </h2>
            <p className="section__subtitle">
              Calculated directly from MongoDB. Claimed items are tracked separately from Returned items.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={loadStats}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh Stats'}
          </button>
        </div>

        {loading && !stats && (
          <div className="state-card" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading live statistics...</p>
          </div>
        )}

        {error && (
          <div className="alert alert--error alert--with-action" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn--outline btn--sm" onClick={loadStats}>
              Retry
            </button>
          </div>
        )}

        {stats && (
          <div className="stats-grid" aria-live="polite">
            {STAT_CARDS.map((card) => (
              <article key={card.key} className={`stat-card stat-card--${card.accent}`}>
                <p className="stat-card__label">{card.label}</p>
                <p className="stat-card__value">{stats[card.key]}</p>
                <p className="stat-card__desc">{card.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="workflow-heading">
        <h2 id="workflow-heading" className="section__title">
          How It Works
        </h2>
        <div className="info-grid">
          <article className="info-card">
            <span className="info-card__step" aria-hidden="true">01</span>
            <h3 className="info-card__title">Submit a Report</h3>
            <p className="info-card__text">
              Log details about a lost or found item including location, date, category, and student contact info. Every new report opens automatically.
            </p>
          </article>
          <article className="info-card">
            <span className="info-card__step" aria-hidden="true">02</span>
            <h3 className="info-card__title">Search &amp; Filter</h3>
            <p className="info-card__text">
              Browse all campus submissions newest first. Combine name search with report type and category filters to locate matches quickly.
            </p>
          </article>
          <article className="info-card">
            <span className="info-card__step" aria-hidden="true">03</span>
            <h3 className="info-card__title">Update Status</h3>
            <p className="info-card__text">
              Open any report to edit details, mark it as Claimed or Returned, or remove outdated entries after confirmation.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
