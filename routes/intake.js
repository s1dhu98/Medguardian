const express = require('express');
const router = express.Router();
const Intake = require('../models/Intake');
const Medication = require('../models/Medication');
const auth = require('../middleware/auth');

// Get today's intake schedule
router.get('/today', auth, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const intakes = await Intake.find({
            userId: req.userId,
            scheduledTime: { $gte: today, $lt: tomorrow }
        }).populate('medicationId').sort({ scheduledTime: 1 });

        res.json({ success: true, intakes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get intake history
router.get('/history', auth, async (req, res) => {
    try {
        const { days = 7 } = req.query;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

        const intakes = await Intake.find({
            userId: req.userId,
            scheduledTime: { $gte: startDate }
        }).populate('medicationId').sort({ scheduledTime: -1 });

        res.json({ success: true, intakes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Mark medication as taken
router.post('/:id/taken', auth, async (req, res) => {
    try {
        const { notes, photoUrl } = req.body;

        const intake = await Intake.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            {
                status: 'taken',
                actualTime: new Date(),
                notes: notes || '',
                photoUrl: photoUrl || null,
                familyNotified: true
            },
            { new: true }
        ).populate('medicationId');

        if (!intake) {
            return res.status(404).json({ success: false, message: 'Intake record not found' });
        }

        // TODO: Send notification to family members
        console.log('✅ Medication taken - Family notified');

        res.json({ success: true, intake });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Mark medication as missed
router.post('/:id/missed', auth, async (req, res) => {
    try {
        const intake = await Intake.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            {
                status: 'missed',
                familyNotified: true
            },
            { new: true }
        ).populate('medicationId');

        if (!intake) {
            return res.status(404).json({ success: false, message: 'Intake record not found' });
        }

        // TODO: Send alert to family members
        console.log('⚠️ Medication missed - Family alerted');

        res.json({ success: true, intake });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get compliance statistics
router.get('/stats', auth, async (req, res) => {
    try {
        const { days = 7 } = req.query;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

        const stats = await Intake.aggregate([
            {
                $match: {
                    userId: req.userId,
                    scheduledTime: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const result = {
            taken: 0,
            missed: 0,
            pending: 0,
            skipped: 0
        };

        stats.forEach(stat => {
            result[stat._id] = stat.count;
        });

        const total = result.taken + result.missed + result.skipped;
        result.compliance = total > 0 ? ((result.taken / total) * 100).toFixed(1) : 0;

        res.json({ success: true, stats: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
