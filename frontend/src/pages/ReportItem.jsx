import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ItemForm from '../components/ItemForm';
import { createItem } from '../services/item.service';

export default function ReportItem() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const handleCreate = async (payload) => {
    setFormError('');
    setServerFieldErrors({});

    try {
      const created = await createItem(payload);
      navigate(`/items/${created._id}`, {
        replace: true,
        state: { flashMessage: 'Report submitted successfully and saved with status Open.' },
      });
    } catch (err) {
      setFormError(err.message || 'Unable to submit report. Please try again.');
      if (err.fieldErrors) {
        setServerFieldErrors(err.fieldErrors);
      }
    }
  };

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <Link to="/" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1 className="page-title">Report Lost or Found Item</h1>
          <p className="page-subtitle">
            Provide clear item details and reporter contact information so campus members can reach you quickly.
          </p>
        </div>
      </div>

      <div className="panel panel--narrow">
        <ItemForm
          mode="create"
          onSubmit={handleCreate}
          onCancel={() => navigate('/items')}
          submitLabel="Submit Report"
          submittingLabel="Submitting Report..."
          serverFieldErrors={serverFieldErrors}
          formError={formError}
        />
      </div>
    </div>
  );
}
