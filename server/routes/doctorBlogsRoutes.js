const express = require('express');
const router = express.Router();
const doctorBlogsController = require('../controllers/doctorBlogsController');

// Get all blogs by doctor ID
router.get('/doctor/:doctorId', doctorBlogsController.getBlogsByDoctor);

// Get one blog by blog ID
router.get('/:blogId', doctorBlogsController.getBlogById);

// Create new blog
router.post('/', doctorBlogsController.createBlog);

// Update blog by blog ID
router.put('/:blogId', doctorBlogsController.updateBlog);

// Delete blog by blog ID
router.delete('/:blogId', doctorBlogsController.deleteBlog);

module.exports = router;
