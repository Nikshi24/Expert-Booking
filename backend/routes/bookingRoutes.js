const express = require('express');
const router = express.Router();
const { body, query, validationResult } = require('express-validator');
const { createBooking, getBookingsByEmail, updateBookingStatus } = require('../controllers/bookingController');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, errors: errors.array() });
  }
  next();
};

const bookingValidation = [
  body('expertId').isMongoId().withMessage('Invalid expert ID'),
  body('slotId').isMongoId().withMessage('Invalid slot ID'),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
  body('time').matches(/^\d{2}:\d{2}$/).withMessage('Time must be HH:MM'),
  body('userName').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('userEmail').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('userPhone').matches(/^[+]?[\d\s\-().]{7,15}$/).withMessage('Valid phone number is required'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes too long'),
];

router.post('/', bookingValidation, validate, createBooking);
router.get('/', [query('email').isEmail().withMessage('Valid email required')], validate, getBookingsByEmail);
router.patch('/:id/status', [body('status').isIn(['Pending', 'Confirmed', 'Completed', 'Cancelled'])], validate, updateBookingStatus);

module.exports = router;
