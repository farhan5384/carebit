const oracledb = require('oracledb');
const initOracleConnection = require('../database/config');


function sanitizeOracleResult(result) {
  if (!result) return null;
  
  if (Array.isArray(result)) {
    return result.map(row => sanitizeOracleResult(row));
  }
  
  if (typeof result === 'object' && result !== null) {
    const plainObj = {};
    for (const key in result) {
      // Skip Oracle-specific properties that might cause circular references
      if (key.startsWith('_')) continue;
      plainObj[key] = sanitizeOracleResult(result[key]);
    }
    return plainObj;
  }
  
  return result;
}

// Get all blogs by doctorId
const getBlogsByDoctor = async (req, res) => {
  const { doctorId } = req.params;
  if (!doctorId) return res.status(400).json({ message: "Missing doctorId" });

  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT blog_id as "blogId", 
              doctor_id as "doctorId", 
              title, 
              preview, 
              content, 
              TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') as "createdAt",
              TO_CHAR(updated_at, 'YYYY-MM-DD HH24:MI:SS') as "updatedAt"
       FROM doctor_blog
       WHERE doctor_id = :doctorId
       ORDER BY created_at DESC`,
      { doctorId: parseInt(doctorId) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    // Process LOB content
    const blogs = await Promise.all(result.rows.map(async (row) => {
      if (row.CONTENT && typeof row.CONTENT.getData === 'function') {
        try {
          row.CONTENT = await row.CONTENT.getData();
        } catch (err) {
          console.error("Error reading LOB content:", err);
          row.CONTENT = null;
        }
      }
      return row;
    }));

    res.json({ success: true, data: blogs });

  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

// Get one blog by blogId
const getBlogById = async (req, res) => {
  const { blogId } = req.params;
  if (!blogId) return res.status(400).json({ message: "Missing blogId" });

  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT blog_id as "blogId", 
              doctor_id as "doctorId", 
              title, 
              preview, 
              content, 
              TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') as "createdAt",
              TO_CHAR(updated_at, 'YYYY-MM-DD HH24:MI:SS') as "updatedAt"
       FROM doctor_blog
       WHERE blog_id = :blogId`,
      { blogId: parseInt(blogId) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const blog = result.rows[0];
    // Process LOB content
    if (blog.CONTENT && typeof blog.CONTENT.getData === 'function') {
      try {
        blog.CONTENT = await blog.CONTENT.getData();
      } catch (err) {
        console.error("Error reading LOB content:", err);
        blog.CONTENT = null;
      }
    }

    res.json({ success: true, data: blog });

  } catch (error) {
    console.error("Error fetching blog:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

// Create new blog
const createBlog = async (req, res) => {
  const { doctor_id, title, content, preview } = req.body;
  if (!doctor_id || !title || !content)
    return res.status(400).json({ message: "Missing required fields" });

  let connection;
  try {
    connection = await initOracleConnection();

    await connection.execute(
      `INSERT INTO doctor_blog (blog_id, doctor_id, title, content, preview, created_at, updated_at)
       VALUES (doctor_blog_seq.NEXTVAL, :doctor_id, :title, :content, :preview, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      { doctor_id, title, content, preview: preview || null },
      { autoCommit: true }
    );

    res.status(201).json({ success: true, message: "Blog created" });

  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

// Update blog by blogId
const updateBlog = async (req, res) => {
  const { blogId } = req.params;
  const { title, content, preview } = req.body;
  if (!blogId) return res.status(400).json({ message: "Missing blogId" });
  if (!title && !content && !preview)
    return res.status(400).json({ message: "Nothing to update" });

  let connection;
  try {
    connection = await initOracleConnection();

    // Build dynamic update query depending on fields present
    const fields = [];
    const binds = { blogId: parseInt(blogId) };

    if (title) {
      fields.push("title = :title");
      binds.title = title;
    }
    if (content) {
      fields.push("content = :content");
      binds.content = content;
    }
    if (preview !== undefined) {
      fields.push("preview = :preview");
      binds.preview = preview;
    }
    fields.push("updated_at = CURRENT_TIMESTAMP");

    const sql = `UPDATE doctor_blog SET ${fields.join(", ")} WHERE blog_id = :blogId`;

    const result = await connection.execute(sql, binds, { autoCommit: true });

    if (result.rowsAffected === 0)
      return res.status(404).json({ message: "Blog not found" });

    res.json({ success: true, message: "Blog updated" });

  } catch (error) {
    console.error("Error updating blog:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

// Delete blog by blogId
const deleteBlog = async (req, res) => {
  const { blogId } = req.params;
  if (!blogId) return res.status(400).json({ message: "Missing blogId" });

  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `DELETE FROM doctor_blog WHERE blog_id = :blogId`,
      { blogId: parseInt(blogId) },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0)
      return res.status(404).json({ message: "Blog not found" });

    res.json({ success: true, message: "Blog deleted" });

  } catch (error) {
    console.error("Error deleting blog:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  getBlogsByDoctor,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
};
