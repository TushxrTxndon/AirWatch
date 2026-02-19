const express = require('express');
const router = express.Router();
const { getHeatmapData, getAQIData } = require('../controllers/mapController');

router.get('/heatmap', getHeatmapData);
router.get('/aqi', getAQIData);

module.exports = router;
