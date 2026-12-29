import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import ItemList from '../components/ItemList';
import { fetchItems } from '../services/item.service';
import { fetchDashboardStats } from '../services/dashboard.service';
import { CATEGORIES, REPORT_TYPES } from '../utils/constants';

export default function BrowseItems() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const search = searchParams.get('search') || '';
  const reportType = searchParams.get('reportType') || '';
  const category = searchParams.get('category') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [items, setItems] = useState([]);
  const [totalInDatabase, setTotalInDatabase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flashMessage, setFlashMessage] = useState(location.state?.flashMessage || '');

  useEffect(() => {
    if (location.state?.flashMessage) {
      setFlashMessage(location.state.flashMessage);
      navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  }, [location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Debounce typing in search box to update URL search params smoothly
  useEffect(() => {
    const trimmedInput = searchInput.trim();
    if (trimmedInput === search) return undefined;

    const timer = setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams);
      if (trimmedInput) {
        nextParams.set('search', trimmedInput);
      } else {
        nextParams.delete('search');
      }
      setSearchParams(nextParams, { replace: true });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchInput, search, searchParams, setSearchParams]);

  const hasActiveFilters = Boolean(search || reportType || category);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchItems({ search, reportType, category });
      setItems(data);

      if (data.length === 0 && hasActiveFilters) {
        try {
          const stats = await fetchDashboardStats();
          setTotalInDatabase(Number(stats.totalReports) || 0);
        } catch {
          setTotalInDatabase(null);
        }
      } else if (!hasActiveFilters) {
        setTotalInDatabase(data.length);
      } else {
        setTotalInDatabase((prev) => (prev && prev > data.length ? prev : data.length));
      }
    } catch (err) {
      setError(err.message || 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, [search, reportType, category, hasActiveFilters]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const isDatabaseEmpty = !hasActiveFilters && items.length === 0
    || (hasActiveFilters && items.length === 0 && totalInDatabase === 0);

  return (
    <div className="container page">
      <div className="page-header page-header--split">
        <div>
          <h1 className="page-title">Browse Lost &amp; Found Items</h1>
          <p className="page-subtitle">
            Showing reports newest first. Combine name search with report type and category filters.
          </p>
        </div>
        <Link to="/report" className="btn btn--primary">
          Report Item
        </Link>
      </div>

      {flashMessage && (
        <div className="alert alert--success alert--with-action" role="status" aria-live="polite">
          <span>{flashMessage}</span>
          <button
            type="button"
            className="alert__dismiss"
            aria-label="Dismiss message"
            onClick={() => setFlashMessage('')}
          >
            ×
          </button>
        </div>
      )}

      <section className="filter-panel" aria-label="Search and filter reports">
        <div className="filter-grid">
          <div className="form-field filter-field--search">
            <label htmlFor="filter-search" className="form-label">
              Search by Item Name
            </label>
            <input
              id="filter-search"
              type="search"
              className="form-input"
              placeholder="e.g., Calculator, Water Bottle, ID..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="filter-type" className="form-label">
              Report Type
            </label>
            <select
              id="filter-type"
              className="form-select"
              value={reportType}
              onChange={(event) => updateFilter('reportType', event.target.value)}
            >
              <option value="">All Types</option>
              {REPORT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="filter-category" className="form-label">
              Category
            </label>
            <select
              id="filter-category"
              className="form-select"
              value={category}
              onChange={(event) => updateFilter('category', event.target.value)}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-actions">
            <button
              type="button"
              className="btn btn--secondary btn--full"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters && !searchInput}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </section>

      {!loading && !error && (
        <div className="results-bar" aria-live="polite">
          <p className="results-bar__count">
            {items.length === 1 ? '1 report' : `${items.length} reports`}
            {hasActiveFilters ? ' matching your filters' : ' total'}
          </p>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={loadItems}
          >
            Refresh
          </button>
        </div>
      )}

      {loading && (
        <div className="state-card" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading reports...</p>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert--error alert--with-action" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn--outline btn--sm" onClick={loadItems}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && <ItemList items={items} />}

      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          {isDatabaseEmpty ? (
            <>
              <h2 className="empty-state__title">No reports submitted yet</h2>
              <p className="empty-state__text">
                The campus lost and found database is currently empty. Be the first to report a lost or found item.
              </p>
              <Link to="/report" className="btn btn--primary">
                Report an Item
              </Link>
            </>
          ) : (
            <>
              <h2 className="empty-state__title">No matching reports found</h2>
              <p className="empty-state__text">
                No items matched your current search and filter combination. Try adjusting or clearing your filters.
              </p>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
