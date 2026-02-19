const express = require('express');
const router = express.Router();
const {
    getPosts,
    createPost,
    getPost,
    upvotePost,
    downvotePost,
    addComment,
    getComments,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.route('/')
    .get(getPosts)
    .post(protect, upload.single('image'), createPost);

router.route('/:id')
    .get(getPost);

router.put('/:id/upvote', protect, upvotePost);
router.put('/:id/downvote', protect, downvotePost);

router.route('/:id/comments')
    .get(getComments)
    .post(protect, addComment);

module.exports = router;
