const express = require('express');
const router = express.Router();
const doctorBlogsController = require('../controllers/doctorBlogsController');

// Get all blogs by doctor ID
router.get('/doctor/:doctorId', doctorBlogsController.getBlogsByDoctor);

// Get one blog by blog ID
router.get('/:blogId', doctorBlogsController.getBlogById);

const authenticateToken = require('../controllers/authenticateToken');
const { requireDoctor } = require('../controllers/requireRole');
const { withDb } = require('../utils/db');

// A doctor may only change their own posts.
const ownsBlog = async (req, res, next) => {
  let allowed = false;
  await withDb(async (_req, _res, con) => {
    const found = await con.execute(
      `SELECT 1 FROM doctor_blog WHERE blog_id = :id AND doctor_id = :doctorId`,
      { id: Number(req.params.blogId), doctorId: req.user.doctor_id }
    );
    if (found.rows.length === 0) return res.status(403).json({ message: 'Not your post' });
    allowed = true;
  })(req, res);
  if (allowed) next();
};

// Create new blog
router.post('/', authenticateToken, requireDoctor, (req, res, next) => {
  req.body.doctor_id = req.user.doctor_id;
  next();
}, doctorBlogsController.createBlog);

// Update blog by blog ID
router.put('/:blogId', authenticateToken, requireDoctor, ownsBlog, doctorBlogsController.updateBlog);

// Delete blog by blog ID
router.delete('/:blogId', authenticateToken, requireDoctor, ownsBlog, doctorBlogsController.deleteBlog);

module.exports = router;
