const mongoose = require('mongoose');

const shopItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
    },
    cost: {
        type: Number,
        required: true,
    },
    imageUrl: {
        type: String, // Icon/Image for the item
    },
    type: {
        type: String,
        enum: ['Badge', 'Theme', 'AvatarFrame'],
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('ShopItem', shopItemSchema);
