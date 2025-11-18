const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Medication name is required'],
        trim: true
    },
    dosage: {
        type: String,
        required: [true, 'Dosage is required'],
        trim: true
    },
    frequency: {
        type: String,
        required: [true, 'Frequency is required'],
        enum: ['once', 'twice', 'thrice', 'custom']
    },
    times: [{
        type: String,
        required: true
    }],
    startDate: {
        type: Date,
        required: [true, 'Start date is required']
    },
    endDate: {
        type: Date,
        default: null
    },
    instructions: {
        type: String,
        default: ''
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for efficient queries
medicationSchema.index({ userId: 1, isActive: 1 });
medicationSchema.index({ userId: 1, startDate: 1, endDate: 1 });

module.exports = mongoose.model('Medication', medicationSchema);
