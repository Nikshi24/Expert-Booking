const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Expert = require('../models/Expert');

// POST /api/bookings
exports.createBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { expertId, slotId, date, time, userName, userEmail, userPhone, notes } = req.body;

    // Lock the expert document and find the slot
    const expert = await Expert.findById(expertId).session(session);
    if (!expert) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Expert not found' });
    }

    const slot = expert.availableSlots.id(slotId);
    if (!slot) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Time slot not found' });
    }

    if (slot.isBooked) {
      await session.abortTransaction();
      return res.status(409).json({ success: false, message: 'This slot has already been booked. Please choose another.' });
    }

    // Mark slot as booked atomically
    slot.isBooked = true;
    await expert.save({ session });

    // Create booking
    const booking = await Booking.create([{
      expertId,
      expertName: expert.name,
      slotId,
      date,
      time,
      userName,
      userEmail,
      userPhone,
      notes: notes || '',
    }], { session });

    await session.commitTransaction();

    // Emit real-time update via Socket.io
    if (req.io) {
      req.io.to(`expert-${expertId}`).emit('slot-booked', {
        expertId,
        slotId,
        date,
        time,
      });
    }

    res.status(201).json({ success: true, data: booking[0], message: 'Booking confirmed successfully!' });
  } catch (error) {
    await session.abortTransaction();
    // Handle duplicate key error (race condition fallback)
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'This slot was just booked by someone else. Please choose another.' });
    }
    next(error);
  } finally {
    session.endSession();
  }
};

// GET /api/bookings?email=
exports.getBookingsByEmail = async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const bookings = await Booking.find({ userEmail: email.toLowerCase() })
      .sort({ createdAt: -1 })
      .populate('expertId', 'name category avatar');

    res.json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/status
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // If cancelling, free up the slot
    if (status === 'Cancelled' && booking.status !== 'Cancelled') {
      await Expert.findOneAndUpdate(
        { _id: booking.expertId, 'availableSlots._id': booking.slotId },
        { $set: { 'availableSlots.$.isBooked': false } }
      );

      if (req.io) {
        req.io.to(`expert-${booking.expertId}`).emit('slot-freed', {
          expertId: booking.expertId.toString(),
          slotId: booking.slotId.toString(),
          date: booking.date,
          time: booking.time,
        });
      }
    }

    booking.status = status;
    await booking.save();

    res.json({ success: true, data: booking, message: `Booking status updated to ${status}` });
  } catch (error) {
    next(error);
  }
};
