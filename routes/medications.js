const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Medication = require('../models/Medication');
const Intake = require('../models/Intake');
const auth = require('../middleware/auth');

// Get all medications for user
router.get('/', auth, async (req, res) => {
    try {
        const medications = await Medication.find({ 
            userId: req.userId,
            isActive: true 
        }).sort({ createdAt: -1 });
        
        res.json({ success: true, medications });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get single medication
router.get('/:id', auth, async (req, res) => {
    try {
        const medication = await Medication.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!medication) {
            return res.status(404).json({ success: false, message: 'Medication not found' });
        }

        res.json({ success: true, medication });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Create medication
router.post('/', [auth, [
    body('name').trim().notEmpty(),
    body('dosage').trim().notEmpty(),
    body('frequency').isIn(['once', 'twice', 'thrice', 'custom']),
    body('startDate').isISO8601()
]], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { name, dosage, frequency, times, startDate, endDate, instructions } = req.body;

        // Generate times based on frequency
        let scheduleTimes = times || [];
        if (frequency === 'once') scheduleTimes = ['09:00'];
        else if (frequency === 'twice') scheduleTimes = ['09:00', '21:00'];
        else if (frequency === 'thrice') scheduleTimes = ['09:00', '14:00', '21:00'];

        const medication = new Medication({
            userId: req.userId,
            name,
            dosage,
            frequency,
            times: scheduleTimes,
            startDate,
            endDate: endDate || null,
            instructions: instructions || ''
        });

        await medication.save();

        // Create intake schedules for the next 7 days
        await createIntakeSchedules(medication);

        res.status(201).json({ success: true, medication });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update medication
router.put('/:id', auth, async (req, res) => {
    try {
        const medication = await Medication.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!medication) {
            return res.status(404).json({ success: false, message: 'Medication not found' });
        }

        res.json({ success: true, medication });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete medication
router.delete('/:id', auth, async (req, res) => {
    try {
        const medication = await Medication.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            { isActive: false },
            { new: true }
        );

        if (!medication) {
            return res.status(404).json({ success: false, message: 'Medication not found' });
        }

        res.json({ success: true, message: 'Medication deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Helper function to create intake schedules
async function createIntakeSchedules(medication) {
    const intakes = [];
    const startDate = new Date(medication.startDate);
    const endDate = medication.endDate ? new Date(medication.endDate) : new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        for (const time of medication.times) {
            const [hours, minutes] = time.split(':');
            const scheduledTime = new Date(d);
            scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

            intakes.push({
                userId: medication.userId,
                medicationId: medication._id,
                scheduledTime,
                status: 'pending'
            });
        }
    }

    await Intake.insertMany(intakes);
}

module.exports = router;
