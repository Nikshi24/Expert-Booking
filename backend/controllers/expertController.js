const Expert = require('../models/Expert');

// GET /api/experts
exports.getExperts = async (req, res, next) => {
  try {
    const { page = 1, limit = 9, category, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (search) filter.$text = { $search: search };

    const [experts, total] = await Promise.all([
      Expert.find(filter)
        .select('-availableSlots')
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ rating: -1, createdAt: -1 }),
      Expert.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: experts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/experts/:id
exports.getExpertById = async (req, res, next) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) {
      return res.status(404).json({ success: false, message: 'Expert not found' });
    }

    // Only return future slots
    const today = new Date().toISOString().split('T')[0];
    expert.availableSlots = expert.availableSlots.filter(s => s.date >= today);

    res.json({ success: true, data: expert });
  } catch (error) {
    next(error);
  }
};
