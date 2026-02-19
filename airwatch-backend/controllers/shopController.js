const ShopItem = require('../models/ShopItem');
const User = require('../models/User');

// @desc    Get all shop items
// @route   GET /api/shop
// @access  Public
const getShopItems = async (req, res) => {
    try {
        const items = await ShopItem.find({});
        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a shop item (Admin only)
// @route   POST /api/shop
// @access  Private/Admin
const createShopItem = async (req, res) => {
    try {
        const { name, description, cost, type, imageUrl } = req.body;

        const item = await ShopItem.create({
            name,
            description,
            cost,
            type,
            imageUrl
        });

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Buy an item
// @route   POST /api/shop/buy/:id
// @access  Private
const buyItem = async (req, res) => {
    try {
        const item = await ShopItem.findById(req.params.id);
        const user = await User.findById(req.user.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        if (user.coins < item.cost) {
            return res.status(400).json({ message: 'Not enough coins' });
        }

        // Check if user already owns the item
        if (user.inventory.includes(item._id)) {
            return res.status(400).json({ message: 'Item already in inventory' });
        }

        // Deduct coins and add to inventory
        user.coins -= item.cost;
        user.inventory.push(item._id);

        // If it's a badge, add to badges array as well for easier display
        if (item.type === 'Badge') {
            user.badges.push(item.name);
        }

        await user.save();

        res.status(200).json({
            message: `Successfully purchased ${item.name}`,
            coins: user.coins,
            inventory: user.inventory
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getShopItems,
    createShopItem,
    buyItem,
};
