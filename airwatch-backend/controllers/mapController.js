const Post = require('../models/Post');
const axios = require('axios');

// @desc    Get heatmap data (posts locations)
// @route   GET /api/map/heatmap
// @access  Public
const getHeatmapData = async (req, res) => {
    try {
        const posts = await Post.find({ status: { $ne: 'Flagged' } }, 'location title category aiAnalysis');

        const heatmapData = posts.map(post => {
            // Weight logic: higher severity = higher weight in heatmap
            let weight = 1;
            if (post.aiAnalysis && post.aiAnalysis.severity) {
                weight = post.aiAnalysis.severity / 2; // Scale 1-10 to 0.5-5
            }

            return {
                lat: post.location.coordinates[1],
                lng: post.location.coordinates[0],
                weight: weight,
                title: post.title,
                category: post.category
            };
        });

        res.status(200).json(heatmapData);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get AQI data (Proxy to external API like WAQI)
// @route   GET /api/map/aqi
// @access  Public
const getAQIData = async (req, res) => {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
        return res.status(400).json({ message: "Latitude and Longitude required" });
    }

    try {
        const waqiToken = process.env.WAQI_TOKEN;

        // If token exists, fetch real data
        if (waqiToken) {
            const response = await axios.get(`https://api.waqi.info/feed/geo:${lat};${lng}/?token=${waqiToken}`);
            if (response.data.status === 'ok') {
                return res.status(200).json(response.data.data);
            } else {
                // API might return error status even if request worked
                console.error("WAQI API Error:", response.data.data);
            }
        }

        // Fallback MOCK DATA for Hackathon if API fails or no token
        console.log("Using Mock AQI Data (Fallback)");
        const mockAQI = {
            aqi: Math.floor(Math.random() * (300 - 50 + 1) + 50),
            city: { name: "New Delhi (Mock/Fallback)" },
            dominentpol: "pm25",
            time: { s: new Date().toISOString() }
        };

        res.status(200).json(mockAQI);

    } catch (error) {
        console.error("AQI Fetch Error:", error.message);
        res.status(500).json({ message: 'Error fetching AQI data' });
    }
};

module.exports = {
    getHeatmapData,
    getAQIData,
};
