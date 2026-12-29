const mongoose = require('mongoose');
const {
  Item,
  REPORT_TYPES,
  CATEGORIES,
  STATUSES,
  EMAIL_REGEX,
} = require('../models/Item');

const REQUIRED_TEXT_FIELDS = [
  'itemName',
  'description',
  'location',
  'studentName',
  'rollNumber',
];

const CREATE_FIELDS = [
  ...REQUIRED_TEXT_FIELDS,
  'contactEmail',
  'reportDate',
  'reportType',
  'category',
];

const EDITABLE_FIELDS = [...CREATE_FIELDS, 'status'];
const IMMUTABLE_META_FIELDS = ['_id', 'createdAt', 'updatedAt', '__v'];

const FIELD_LABELS = {
  itemName: 'Item name',
  description: 'Description',
  location: 'Location',
  studentName: 'Student name',
  rollNumber: 'Roll number',
  contactEmail: 'Contact email',
  reportDate: 'Report date',
  reportType: 'Report type',
  category: 'Category',
  status: 'Status',
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Parses a date string into a UTC midnight Date preserving the exact calendar date.
 * Rejects impossible calendar dates such as 2026-02-30.
 */
function parseReportDate(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  const isoPrefixMatch = /^(\d{4})-(\d{2})-(\d{2})T/.exec(trimmed);

  if (dateOnlyMatch || isoPrefixMatch) {
    const match = dateOnlyMatch || isoPrefixMatch;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    if (month < 1 || month > 12 || day < 1 || day > 31) {
      return null;
    }

    const candidate = new Date(Date.UTC(year, month - 1, day));
    if (
      candidate.getUTCFullYear() !== year ||
      candidate.getUTCMonth() !== month - 1 ||
      candidate.getUTCDate() !== day
    ) {
      return null;
    }

    if (isoPrefixMatch) {
      const fullParsed = new Date(trimmed);
      if (Number.isNaN(fullParsed.getTime())) {
        return null;
      }
    }

    return candidate;
  }

  return null;
}

function validateAndPickField(field, rawValue, errors) {
  const label = FIELD_LABELS[field] || field;

  if (REQUIRED_TEXT_FIELDS.includes(field)) {
    if (typeof rawValue !== 'string' || rawValue.trim().length === 0) {
      errors[field] = `${label} is required and must be a non-empty string.`;
      return undefined;
    }
    return rawValue.trim();
  }

  if (field === 'contactEmail') {
    if (typeof rawValue !== 'string' || !EMAIL_REGEX.test(rawValue.trim())) {
      errors.contactEmail = 'Contact email must be a valid email address.';
      return undefined;
    }
    return rawValue.trim().toLowerCase();
  }

  if (field === 'reportDate') {
    const parsedDate = parseReportDate(rawValue);
    if (!parsedDate) {
      errors.reportDate = 'Report date must be a valid date in YYYY-MM-DD format.';
      return undefined;
    }
    return parsedDate;
  }

  if (field === 'reportType') {
    if (typeof rawValue !== 'string' || !REPORT_TYPES.includes(rawValue.trim())) {
      errors.reportType = `Report type must be one of: ${REPORT_TYPES.join(', ')}.`;
      return undefined;
    }
    return rawValue.trim();
  }

  if (field === 'category') {
    if (typeof rawValue !== 'string' || !CATEGORIES.includes(rawValue.trim())) {
      errors.category = `Category must be one of: ${CATEGORIES.join(', ')}.`;
      return undefined;
    }
    return rawValue.trim();
  }

  if (field === 'status') {
    if (typeof rawValue !== 'string' || !STATUSES.includes(rawValue.trim())) {
      errors.status = `Status must be one of: ${STATUSES.join(', ')}.`;
      return undefined;
    }
    return rawValue.trim();
  }

  return undefined;
}

function formatMongooseValidationError(err) {
  const errors = {};
  if (err && err.errors) {
    Object.keys(err.errors).forEach((key) => {
      errors[key] = err.errors[key].message;
    });
  }
  return errors;
}

// POST /api/items
async function createItem(req, res, next) {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Request body must be a JSON object.' });
    }

    const errors = {};
    const payload = {};

    CREATE_FIELDS.forEach((field) => {
      if (!Object.prototype.hasOwnProperty.call(req.body, field)) {
        errors[field] = `${FIELD_LABELS[field]} is required.`;
        return;
      }
      const validated = validateAndPickField(field, req.body[field], errors);
      if (validated !== undefined) {
        payload[field] = validated;
      }
    });

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Validation failed. Please check the highlighted fields.',
        errors,
      });
    }

    // Always enforce Open on creation regardless of any status sent by client
    payload.status = 'Open';

    const createdItem = await Item.create(payload);
    return res.status(201).json(createdItem);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed. Please check the highlighted fields.',
        errors: formatMongooseValidationError(err),
      });
    }
    return next(err);
  }
}

// GET /api/items
async function getItems(req, res, next) {
  try {
    const filter = {};
    const { search, reportType, category } = req.query;

    if (search !== undefined) {
      if (typeof search !== 'string') {
        return res.status(400).json({ message: 'Search query must be a string.' });
      }
      const trimmedSearch = search.trim();
      if (trimmedSearch.length > 0) {
        filter.itemName = { $regex: escapeRegex(trimmedSearch), $options: 'i' };
      }
    }

    if (reportType !== undefined && reportType !== '') {
      if (typeof reportType !== 'string' || !REPORT_TYPES.includes(reportType.trim())) {
        return res.status(400).json({
          message: `Invalid reportType filter. Allowed values: ${REPORT_TYPES.join(', ')}.`,
        });
      }
      filter.reportType = reportType.trim();
    }

    if (category !== undefined && category !== '') {
      if (typeof category !== 'string' || !CATEGORIES.includes(category.trim())) {
        return res.status(400).json({
          message: `Invalid category filter. Allowed values: ${CATEGORIES.join(', ')}.`,
        });
      }
      filter.category = category.trim();
    }

    const items = await Item.find(filter).sort({ createdAt: -1, _id: -1 });
    return res.status(200).json(items);
  } catch (err) {
    return next(err);
  }
}

// GET /api/items/:id
async function getItemById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID format.' });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    return res.status(200).json(item);
  } catch (err) {
    return next(err);
  }
}

// PUT /api/items/:id
async function updateItem(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID format.' });
    }

    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Request body must be a JSON object.' });
    }

    const bodyKeys = Object.keys(req.body);
    const unknownFields = bodyKeys.filter(
      (key) => !EDITABLE_FIELDS.includes(key) && !IMMUTABLE_META_FIELDS.includes(key)
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        message: `Unknown or disallowed field(s): ${unknownFields.join(', ')}.`,
      });
    }

    const providedEditableFields = bodyKeys.filter((key) =>
      EDITABLE_FIELDS.includes(key)
    );

    if (providedEditableFields.length === 0) {
      return res.status(400).json({
        message: 'Provide at least one valid field to update.',
      });
    }

    const existingItem = await Item.findById(id);
    if (!existingItem) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    const errors = {};
    const updates = {};

    providedEditableFields.forEach((field) => {
      const validated = validateAndPickField(field, req.body[field], errors);
      if (validated !== undefined) {
        updates[field] = validated;
      }
    });

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Validation failed. Please check the highlighted fields.',
        errors,
      });
    }

    Object.keys(updates).forEach((field) => {
      existingItem[field] = updates[field];
    });

    const updatedItem = await existingItem.save();
    return res.status(200).json(updatedItem);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed. Please check the highlighted fields.',
        errors: formatMongooseValidationError(err),
      });
    }
    return next(err);
  }
}

// DELETE /api/items/:id
async function deleteItem(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID format.' });
    }

    const deletedItem = await Item.findByIdAndDelete(id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    return res.status(200).json({
      message: 'Report deleted successfully.',
      id: deletedItem._id,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
};
