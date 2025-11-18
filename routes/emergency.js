const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Medication = require('../models/Medication');
const Intake = require('../models/Intake');
const auth = require('../middleware/auth');

// Get emergency summary
router.get('/summary', auth, async (req, res) => {
    try {
        // Get user info
        const user = await User.findById(req.userId).select('-password');
        
        // Get active medications
        const medications = await Medication.find({
            userId: req.userId,
            isActive: true
        });

        // Get recent intake history (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentIntakes = await Intake.find({
            userId: req.userId,
            scheduledTime: { $gte: sevenDaysAgo },
            status: { $in: ['taken', 'missed'] }
        }).populate('medicationId').sort({ scheduledTime: -1 });

        const summary = {
            patient: {
                name: user.name,
                age: user.age,
                healthConditions: user.healthConditions,
                allergies: user.allergies,
                emergencyContact: user.emergencyContact
            },
            currentMedications: medications.map(med => ({
                name: med.name,
                dosage: med.dosage,
                frequency: med.frequency,
                times: med.times,
                instructions: med.instructions
            })),
            recentHistory: recentIntakes.map(intake => ({
                medication: intake.medicationId?.name || 'Unknown',
                dosage: intake.medicationId?.dosage || '',
                scheduledTime: intake.scheduledTime,
                actualTime: intake.actualTime,
                status: intake.status
            })),
            generatedAt: new Date()
        };

        res.json({ success: true, summary });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
