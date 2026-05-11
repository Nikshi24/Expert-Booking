const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  expertId: { type: mongoose.Schema.Types.ObjectId, ref: 'Expert', required: true },
  expertName: { type: String, required: true },
  slotId: { type: mongoose.Schema.Types.ObjectId, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  time: { type: String, required: true }, // HH:MM
  userName: { type: String, required: true, trim: true },
  userEmail: { type: String, required: true, lowercase: true, trim: true },
  userPhone: { type: String, required: true, trim: true },
  notes: { type: String, default: '', trim: true },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
    default: 'Pending',
  },
}, { timestamps: true });

// Compound unique index to prevent double booking
bookingSchema.index(
  { expertId: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: 'Cancelled' } } }
);

bookingSchema.index({ userEmail: 1 });
bookingSchema.index({ expertId: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
