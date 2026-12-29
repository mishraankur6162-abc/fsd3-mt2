const mongoose = require('mongoose');

const REPORT_TYPES = ['Lost', 'Found'];
const CATEGORIES = [
  'Electronics',
  'ID Card',
  'Books',
  'Bags',
  'Accessories',
  'Other',
];
const STATUSES = ['Open', 'Claimed', 'Returned'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const nonEmptyStringValidator = {
  validator: (value) => typeof value === 'string' && value.trim().length > 0,
  message: '{PATH} must be a non-empty string.',
};

const itemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, 'Item name is required.'],
      trim: true,
      validate: nonEmptyStringValidator,
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      validate: nonEmptyStringValidator,
    },
    location: {
      type: String,
      required: [true, 'Location is required.'],
      trim: true,
      validate: nonEmptyStringValidator,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required.'],
      trim: true,
      validate: nonEmptyStringValidator,
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required.'],
      trim: true,
      validate: nonEmptyStringValidator,
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required.'],
      trim: true,
      lowercase: true,
      validate: {
        validator: (value) =>
          typeof value === 'string' && EMAIL_REGEX.test(value.trim()),
        message: 'Contact email must be a valid email address.',
      },
    },
    reportDate: {
      type: Date,
      required: [true, 'Report date is required.'],
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()),
        message: 'Report date must be a valid date.',
      },
    },
    reportType: {
      type: String,
      required: [true, 'Report type is required.'],
      trim: true,
      enum: {
        values: REPORT_TYPES,
        message: 'Report type must be either Lost or Found.',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      trim: true,
      enum: {
        values: CATEGORIES,
        message:
          'Category must be one of Electronics, ID Card, Books, Bags, Accessories, or Other.',
      },
    },
    status: {
      type: String,
      required: [true, 'Status is required.'],
      trim: true,
      enum: {
        values: STATUSES,
        message: 'Status must be one of Open, Claimed, or Returned.',
      },
      default: 'Open',
    },
  },
  {
    timestamps: true,
    collection: 'items',
  }
);

const Item = mongoose.model('Item', itemSchema);

module.exports = {
  Item,
  REPORT_TYPES,
  CATEGORIES,
  STATUSES,
  EMAIL_REGEX,
};
