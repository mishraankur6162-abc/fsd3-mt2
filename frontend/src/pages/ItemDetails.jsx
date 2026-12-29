import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import ItemForm from '../components/ItemForm';
import StatusBadge from '../components/StatusBadge';
import { deleteItem, fetchItemById, updateItem } from '../services/item.service';
import { formatCalendarDate, formatTimestamp } from '../utils/date';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [errorStatus, setErrorStatus] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const [statusUpdating, setStatusUpdating] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [flashMessage, setFlashMessage] = useState(location.state?.flashMessage || '');

  useEffect(() => {
    if (location.state?.flashMessage) {
      setFlashMessage(location.state.flashMessage);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const loadItem = useCallback(async () => {
    setLoading(true);
    setError('');
    setErrorStatus(null);
    try {
      const data = await fetchItemById(id);
      setItem(data);
    } catch (err) {
      setItem(null);
      setErrorStatus(err.status || null);
      setError(err.message || 'Unable to load this report.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  useEffect(() => {
    if (!deleteDialogOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        setDeleteDialogOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteDialogOpen, deleting]);

  const handleEditSubmit = async (payload) => {
    setFormError('');
    setServerFieldErrors({});
    setActionError('');
    setFlashMessage('');

    try {
      const updated = await updateItem(id, payload);
      setItem(updated);
      setIsEditing(false);
      setFlashMessage('Report details updated successfully.');
    } catch (err) {
      setFormError(err.message || 'Unable to update report.');
      if (err.fieldErrors) {
        setServerFieldErrors(err.fieldErrors);
      }
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (statusUpdating || !item || item.status === nextStatus) return;

    setStatusUpdating(true);
    setActionError('');
    setFlashMessage('');

    try {
      const updated = await updateItem(id, { status: nextStatus });
      setItem(updated);
      setFlashMessage(`Report status updated to ${nextStatus}.`);
    } catch (err) {
      setActionError(err.message || 'Unable to update report status.');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setActionError('');

    try {
      await deleteItem(id);
      navigate('/items', {
        replace: true,
        state: { flashMessage: 'Report deleted successfully.' },
      });
    } catch (err) {
      setActionError(err.message || 'Unable to delete report.');
      setDeleteDialogOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page">
        <div className="state-card" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading report details...</p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    const isMissingOrInvalid = errorStatus === 404 || errorStatus === 400;
    return (
      <div className="container page">
        <div className="empty-state">
          <h1 className="empty-state__title">
            {errorStatus === 400
              ? 'Invalid Report Link'
              : errorStatus === 404
                ? 'Report Not Found'
                : 'Could Not Load Report'}
          </h1>
          <p className="empty-state__text">
            {error || 'The report you are looking for does not exist or may have been removed.'}
          </p>
          <div className="empty-state__actions">
            {!isMissingOrInvalid && (
              <button type="button" className="btn btn--primary" onClick={loadItem}>
                Retry
              </button>
            )}
            <Link to="/items" className="btn btn--secondary">
              Browse Items
            </Link>
            <Link to="/" className="btn btn--outline">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-header page-header--split">
        <div>
          <Link to="/items" className="back-link">
            ← Back to Browse Items
          </Link>
          <h1 className="page-title">{item.itemName}</h1>
          <div className="detail-badges">
            <StatusBadge value={item.reportType} variant="type" />
            <StatusBadge value={item.status} variant="status" />
            <span className="category-pill">{item.category}</span>
          </div>
        </div>

        <div className="detail-header-actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              setIsEditing((prev) => !prev);
              setFormError('');
              setServerFieldErrors({});
            }}
          >
            {isEditing ? 'Cancel Edit' : 'Edit Report'}
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={deleting}
          >
            Delete Report
          </button>
        </div>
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

      {actionError && (
        <div className="alert alert--error" role="alert">
          {actionError}
        </div>
      )}

      {isEditing ? (
        <div className="panel panel--narrow">
          <h2 className="panel__title">Edit Report Details</h2>
          <ItemForm
            mode="edit"
            initialValues={item}
            onSubmit={handleEditSubmit}
            onCancel={() => {
              setIsEditing(false);
              setFormError('');
              setServerFieldErrors({});
            }}
            submitLabel="Save Changes"
            submittingLabel="Saving Changes..."
            serverFieldErrors={serverFieldErrors}
            formError={formError}
          />
        </div>
      ) : (
        <div className="details-layout">
          <section className="panel" aria-labelledby="item-info-heading">
            <h2 id="item-info-heading" className="panel__title">
              Report Information
            </h2>
            <p className="detail-description">{item.description}</p>

            <dl className="detail-grid">
              <div className="detail-item">
                <dt>Item Name</dt>
                <dd>{item.itemName}</dd>
              </div>
              <div className="detail-item">
                <dt>Report Type</dt>
                <dd>{item.reportType}</dd>
              </div>
              <div className="detail-item">
                <dt>Category</dt>
                <dd>{item.category}</dd>
              </div>
              <div className="detail-item">
                <dt>Current Status</dt>
                <dd>
                  <StatusBadge value={item.status} variant="status" />
                </dd>
              </div>
              <div className="detail-item">
                <dt>Location</dt>
                <dd>{item.location}</dd>
              </div>
              <div className="detail-item">
                <dt>Report Date</dt>
                <dd>{formatCalendarDate(item.reportDate)}</dd>
              </div>
            </dl>
          </section>

          <aside className="details-sidebar">
            <section className="panel" aria-labelledby="status-actions-heading">
              <h2 id="status-actions-heading" className="panel__title">
                Update Status
              </h2>
              <p className="panel__hint">
                Mark this item as Claimed while verification is in progress, or Returned once handed back.
              </p>
              <div className="status-actions">
                <button
                  type="button"
                  className="btn btn--status-claimed btn--full"
                  onClick={() => handleStatusChange('Claimed')}
                  disabled={statusUpdating || item.status === 'Claimed'}
                >
                  {item.status === 'Claimed' ? 'Currently Claimed' : 'Mark as Claimed'}
                </button>
                <button
                  type="button"
                  className="btn btn--primary btn--full"
                  onClick={() => handleStatusChange('Returned')}
                  disabled={statusUpdating || item.status === 'Returned'}
                >
                  {item.status === 'Returned' ? 'Currently Returned' : 'Mark as Returned'}
                </button>
                {item.status !== 'Open' && (
                  <button
                    type="button"
                    className="btn btn--outline btn--full"
                    onClick={() => handleStatusChange('Open')}
                    disabled={statusUpdating}
                  >
                    Reopen Report
                  </button>
                )}
              </div>
            </section>

            <section className="panel" aria-labelledby="reporter-info-heading">
              <h2 id="reporter-info-heading" className="panel__title">
                Reporter Contact
              </h2>
              <dl className="detail-stack">
                <div className="detail-item">
                  <dt>Student Name</dt>
                  <dd>{item.studentName}</dd>
                </div>
                <div className="detail-item">
                  <dt>Roll Number</dt>
                  <dd className="mono">{item.rollNumber}</dd>
                </div>
                <div className="detail-item">
                  <dt>Contact Email</dt>
                  <dd>
                    <a href={`mailto:${item.contactEmail}`} className="text-link">
                      {item.contactEmail}
                    </a>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="panel" aria-labelledby="timestamps-heading">
              <h2 id="timestamps-heading" className="panel__title">
                Record Metadata
              </h2>
              <dl className="detail-stack">
                <div className="detail-item">
                  <dt>Created At</dt>
                  <dd>{formatTimestamp(item.createdAt)}</dd>
                </div>
                <div className="detail-item">
                  <dt>Last Updated</dt>
                  <dd>{formatTimestamp(item.updatedAt)}</dd>
                </div>
                <div className="detail-item">
                  <dt>Report ID</dt>
                  <dd className="mono mono--small">{item._id}</dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>
      )}

      {deleteDialogOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          aria-describedby="delete-modal-desc"
          onClick={() => {
            if (!deleting) setDeleteDialogOpen(false);
          }}
        >
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="delete-modal-title" className="modal__title">
              Delete this report?
            </h2>
            <p id="delete-modal-desc" className="modal__text">
              This will permanently remove <strong>{item.itemName}</strong> from the Campus Lost &amp; Found database. This action cannot be undone.
            </p>
            <div className="modal__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setDeleteDialogOpen(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
