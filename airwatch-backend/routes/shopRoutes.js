const express = require('express');
const router = express.Router();
const { getShopItems, createShopItem, buyItem } = require('../controllers/shopController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getShopItems);
router.post('/', protect, createShopItem); // Ideally protect with admin check
router.post('/buy/:id', protect, buyItem);

module.exports = router;
