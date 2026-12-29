import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, EMAIL_REGEX, REPORT_TYPES } from '../utils/constants';
import { getTodayInputValue, toDateInputValue } from '../utils/date';

const EMPTY_VALUES = {
  itemName: '',
  reportType: '',
  category: '',
  description: '',
  location: '',
  reportDate: getTodayInputValue(),
  studentName: '',
  rollNumber: '',
  contactEmail: '',
};

function buildInitialState(initialValues) {
  if (!initialValues) {
    return { ...EMPTY_VALUES };
  }
  return {
    itemName: initialValues.itemName ?? '',
    reportType: initialValues.reportType ?? '',
    category: initialValues.category ?? '',
    description: initialValues.description ?? '',
    location: initialValues.location ?? '',
    reportDate: toDateInputValue(initialValues.reportDate) || getTodayInputValue(),
    studentName: initialValues.studentName ?? '',
    rollNumber: initialValues.rollNumber ?? '',
    contactEmail: initialValues.contactEmail ?? '',
  };
}

function validateFormValues(values) {
  const errors = {};

  if (!values.itemName.trim()) {
    errors.itemName = 'Item name is required.';
  }
  if (!REPORT_TYPES.includes(values.reportType)) {
    errors.reportType = 'Please select Lost or Found.';
  }
  if (!CATEGORIES.includes(values.category)) {
    errors.category = 'Please select a valid category.';
  }
  if (!values.description.trim()) {
    errors.description = 'Description is required.';
  }
  if (!values.location.trim()) {
    errors.location = 'Location is required.';
  }
  if (!values.reportDate || !/^\d{4}-\d{2}-\d{2}$/.test(values.reportDate)) {
    errors.reportDate = 'Please select a valid calendar date.';
  } else {
    const [year, month, day] = values.reportDate.split('-').map(Number);
    const check = new Date(Date.UTC(year, month - 1, day));
    if (
      check.getUTCFullYear() !== year ||
      check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day
    ) {
      errors.reportDate = 'Please select a valid calendar date.';
    }
  }
  if (!values.studentName.trim()) {
    errors.studentName = 'Student name is required.';
  }
  if (!values.rollNumber.trim()) {
    errors.rollNumber = 'Roll number is required.';
  }
  if (!values.contactEmail.trim()) {
    errors.contactEmail = 'Contact email is required.';
  } else if (!EMAIL_REGEX.test(values.contactEmail.trim())) {
    errors.contactEmail = 'Please enter a valid email address.';
  }

  return errors;
}

export default function ItemForm({
  mode = 'create',
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel,
  submittingLabel,
  serverFieldErrors = {},
  formError = '',
}) {
  const [values, setValues] = useState(() => buildInitialState(initialValues));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  useEffect(() => {
    setValues(buildInitialState(initialValues));
    setErrors({});
  }, [initialValues]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    const validationErrors = validateFormValues(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalidField = Object.keys(validationErrors)[0];
      const fieldElement = document.getElementById(firstInvalidField);
      if (fieldElement && typeof fieldElement.focus === 'function') {
        fieldElement.focus();
      }
      return;
    }

    // Preserve exact string for rollNumber (including leading zeros)
    const payload = {
      itemName: values.itemName.trim(),
      reportType: values.reportType,
      category: values.category,
      description: values.description.trim(),
      location: values.location.trim(),
      reportDate: values.reportDate,
      studentName: values.studentName.trim(),
      rollNumber: values.rollNumber.trim(),
      contactEmail: values.contactEmail.trim().toLowerCase(),
    };

    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      await onSubmit(payload);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const primaryLabel =
    submitLabel || (mode === 'edit' ? 'Save Changes' : 'Submit Report');
  const busyLabel =
    submittingLabel || (mode === 'edit' ? 'Saving Changes...' : 'Submitting Report...');

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert--error" role="alert">
          {formError}
        </div>
      )}

      <div className="form-section">
        <h2 className="form-section__title">Item Details</h2>
        <div className="form-grid">
          <div className="form-field form-field--full">
            <label htmlFor="itemName" className="form-label">
              Item Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="itemName"
              name="itemName"
              type="text"
              className={`form-input${errors.itemName ? ' form-input--error' : ''}`}
              placeholder="e.g., Black Wireless Headphones"
              value={values.itemName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.itemName)}
              aria-describedby={errors.itemName ? 'itemName-error' : undefined}
              required
            />
            {errors.itemName && (
              <p id="itemName-error" className="field-error" role="alert">
                {errors.itemName}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="reportType" className="form-label">
              Report Type <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <select
              id="reportType"
              name="reportType"
              className={`form-select${errors.reportType ? ' form-input--error' : ''}`}
              value={values.reportType}
              onChange={handleChange}
              aria-invalid={Boolean(errors.reportType)}
              aria-describedby={errors.reportType ? 'reportType-error' : undefined}
              required
            >
              <option value="">Select report type</option>
              {REPORT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.reportType && (
              <p id="reportType-error" className="field-error" role="alert">
                {errors.reportType}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="category" className="form-label">
              Category <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <select
              id="category"
              name="category"
              className={`form-select${errors.category ? ' form-input--error' : ''}`}
              value={values.category}
              onChange={handleChange}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'category-error' : undefined}
              required
            >
              <option value="">Select category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p id="category-error" className="field-error" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="location" className="form-label">
              Location <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              className={`form-input${errors.location ? ' form-input--error' : ''}`}
              placeholder="e.g., Central Library, 2nd Floor"
              value={values.location}
              onChange={handleChange}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? 'location-error' : undefined}
              required
            />
            {errors.location && (
              <p id="location-error" className="field-error" role="alert">
                {errors.location}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="reportDate" className="form-label">
              Date Lost / Found <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="reportDate"
              name="reportDate"
              type="date"
              className={`form-input${errors.reportDate ? ' form-input--error' : ''}`}
              value={values.reportDate}
              onChange={handleChange}
              aria-invalid={Boolean(errors.reportDate)}
              aria-describedby={errors.reportDate ? 'reportDate-error' : undefined}
              required
            />
            {errors.reportDate && (
              <p id="reportDate-error" className="field-error" role="alert">
                {errors.reportDate}
              </p>
            )}
          </div>

          <div className="form-field form-field--full">
            <label htmlFor="description" className="form-label">
              Description <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className={`form-textarea${errors.description ? ' form-input--error' : ''}`}
              placeholder="Include color, brand, identifying marks, or helpful context."
              value={values.description}
              onChange={handleChange}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : undefined}
              required
            />
            {errors.description && (
              <p id="description-error" className="field-error" role="alert">
                {errors.description}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h2 className="form-section__title">Reporter Information</h2>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="studentName" className="form-label">
              Student Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="studentName"
              name="studentName"
              type="text"
              className={`form-input${errors.studentName ? ' form-input--error' : ''}`}
              placeholder="Enter student full name"
              value={values.studentName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.studentName)}
              aria-describedby={errors.studentName ? 'studentName-error' : undefined}
              required
            />
            {errors.studentName && (
              <p id="studentName-error" className="field-error" role="alert">
                {errors.studentName}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="rollNumber" className="form-label">
              Roll Number <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              className={`form-input${errors.rollNumber ? ' form-input--error' : ''}`}
              placeholder="e.g., 00421 (leading zeros preserved)"
              value={values.rollNumber}
              onChange={handleChange}
              aria-invalid={Boolean(errors.rollNumber)}
              aria-describedby={errors.rollNumber ? 'rollNumber-error' : 'rollNumber-hint'}
              required
            />
            {errors.rollNumber ? (
              <p id="rollNumber-error" className="field-error" role="alert">
                {errors.rollNumber}
              </p>
            ) : (
              <p id="rollNumber-hint" className="field-hint">
                Stored as text so leading zeros are preserved.
              </p>
            )}
          </div>

          <div className="form-field form-field--full">
            <label htmlFor="contactEmail" className="form-label">
              Contact Email <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              className={`form-input${errors.contactEmail ? ' form-input--error' : ''}`}
              placeholder="student@university.edu"
              value={values.contactEmail}
              onChange={handleChange}
              aria-invalid={Boolean(errors.contactEmail)}
              aria-describedby={errors.contactEmail ? 'contactEmail-error' : undefined}
              required
            />
            {errors.contactEmail && (
              <p id="contactEmail-error" className="field-error" role="alert">
                {errors.contactEmail}
              </p>
            )}
          </div>
        </div>
      </div>

      {mode === 'create' && (
        <p className="form-note">
          Every new report automatically starts with status <strong>Open</strong>. Status can be updated later from the item details page.
        </p>
      )}

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="btn btn--primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? busyLabel : primaryLabel}
        </button>
      </div>
    </form>
  );
}
