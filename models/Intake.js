const mongoose = require('mongoose');

const intakeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    medicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medication',
        required: true
    },
    scheduledTime: {
        type: Date,
        required: true
    },
    actualTime: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ['pending', 'taken', 'missed', 'skipped'],
        default: 'pending'
    },
    notes: {
        type: String,
        default: ''
    },
    photoUrl: {
        type: String,
        default: null
    },
    notificationSent: {
        type: Boolean,
        default: false
    },
    familyNotified: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
intakeSchema.index({ userId: 1, scheduledTime: -1 });
intakeSchema.index({ userId: 1, status: 1 });
intakeSchema.index({ medicationId: 1, scheduledTime: -1 });

module.exports = mongoose.model('Intake', intakeSchema);
