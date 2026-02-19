const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const { analyzeImage } = require('../services/aiService');

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('user', 'username reputation')
            .sort({ createdAt: -1 });
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
    try {
        const { title, description, category, latitude, longitude, address } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        // Create new post
        const post = await Post.create({
            user: req.user.id,
            title,
            description,
            category,
            imageUrl: req.file.path, // Cloudinary URL
            location: {
                type: 'Point',
                coordinates: [parseFloat(longitude), parseFloat(latitude)],
                formattedAddress: address,
            },
            status: 'Open',
        });

        // Run AI Analysis
        // We do this after creating the post to not block the initial response,
        // or we can await it if we want to send analysis back immediately.
        // For hackathon demo, awaiting is better to show immediate "AI Verification" on frontend.
        const analysis = await analyzeImage(req.file.path);

        post.aiAnalysis = {
            isPollution: analysis.isPollution,
            confidence: analysis.confidence,
            detectedCategory: analysis.category,
            severity: analysis.severity,
            verifiedAt: new Date()
        };

        // Auto-moderation logic
        if (analysis.confidence > 0.7) {
            if (!analysis.isPollution) {
                post.status = 'Flagged';
            } else {
                // Auto-correct category if high confidence
                if (post.category === 'Other' && analysis.category !== 'None') {
                    post.category = analysis.category;
                }
            }
        }

        await post.save();

        // Add reputation to user
        await User.findByIdAndUpdate(req.user.id, {
            $inc: { reputation: 10, coins: 5 }, // Reward for posting
        });

        res.status(201).json(post);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
const getPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate('user', 'username reputation');

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Upvote a post
// @route   PUT /api/posts/:id/upvote
// @access  Private
const upvotePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if already upvoted
        if (post.upvotes.includes(req.user.id)) {
            return res.status(400).json({ message: 'Post already upvoted' });
        }

        // Remove downvote if exists
        if (post.downvotes.includes(req.user.id)) {
            post.downvotes.pull(req.user.id);
        }

        post.upvotes.push(req.user.id);
        await post.save();

        // Reward post owner
        await User.findByIdAndUpdate(post.user, {
            $inc: { reputation: 2 }
        });

        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Downvote a post
// @route   PUT /api/posts/:id/downvote
// @access  Private
const downvotePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if already downvoted
        if (post.downvotes.includes(req.user.id)) {
            return res.status(400).json({ message: 'Post already downvoted' });
        }

        // Remove upvote if exists
        if (post.upvotes.includes(req.user.id)) {
            post.upvotes.pull(req.user.id);
        }

        post.downvotes.push(req.user.id);
        await post.save();

        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add comment
// @route   POST /api/posts/:id/comment
// @access  Private
const addComment = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const comment = await Comment.create({
            text: req.body.text,
            post: req.params.id,
            user: req.user.id,
        });

        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get comments for a post
// @route   GET /api/posts/:id/comments
// @access  Public
const getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.id })
            .populate('user', 'username')
            .sort({ createdAt: -1 });

        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getPosts,
    createPost,
    getPost,
    upvotePost,
    downvotePost,
    addComment,
    getComments,
};
