const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true,
        maxlength: [50, 'Title can not be more than 50 characters'],
    },
    description: {
        type: String,
        required: [true, 'Please add a description'],
        maxlength: [500, 'Description can not be more than 500 characters'],
    },
    category: {
        type: String,
        required: true,
        enum: ['Burning', 'Construction Dust', 'Traffic', 'Industrial', 'Other'],
    },
    imageUrl: {
        type: String,
        required: true,
    },
    location: {
        // GeoJSON Point
        type: {
            type: String,
            enum: ['Point'],
            required: true,
        },
        coordinates: {
            type: [Number],
            required: true,
            index: '2dsphere',
        },
        formattedAddress: String,
    },
    aiAnalysis: {
        isPollution: { type: Boolean, default: false },
        confidence: { type: Number, default: 0 },
        detectedCategory: String,
        severity: { type: Number, min: 1, max: 10 },
        verifiedAt: Date
    },
    upvotes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }],
    downvotes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }],
    status: {
        type: String,
        enum: ['Open', 'Investigating', 'Resolved', 'Flagged'], // Added Flagged
        default: 'Open',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Post', postSchema);
