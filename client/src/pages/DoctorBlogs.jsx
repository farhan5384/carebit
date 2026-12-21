import React, { useEffect, useState } from "react";
import "../styles/DoctorDashboard.css";
import axios from "axios";

export default function DoctorBlogs({ doctorId, doctorName }) {
  // তোমার আগের স্টেট...
  const [blogs, setBlogs] = useState([]);
  const [expandedBlogId, setExpandedBlogId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editMode, setEditMode] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPreview, setEditPreview] = useState("");
  const [editContent, setEditContent] = useState("");

  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPreview, setNewPreview] = useState("");
  const [newContent, setNewContent] = useState("");

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/blogs/doctor/${doctorId}`
      );
      if (res.data.success) {
        setBlogs(res.data.data);
        setError(null);
      } else {
        setError("Failed to fetch blogs");
      }
    } catch (err) {
      console.error("Error loading blogs:", err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorId) {
      fetchBlogs();
    }
  }, [doctorId]);

  const toggleBlogExpand = (blogId) => {
    setExpandedBlogId(expandedBlogId === blogId ? null : blogId);
  };

  const handleEditBlog = (blog) => {
    setEditMode(blog.blogId);
    setEditTitle(blog.TITLE);
    setEditPreview(blog.PREVIEW);
    setEditContent(blog.CONTENT);
  };

  const cancelEdit = () => {
    setEditMode(null);
  };

  const saveEditBlog = async (blogId) => {
    try {
      await axios.put(`http://localhost:5000/api/blogs/${blogId}`, {
        title: editTitle,
        preview: editPreview,
        content: editContent,
      });
      setEditMode(null);
      fetchBlogs();
    } catch (error) {
      console.error("Failed to update blog:", error);
      alert("Failed to update blog");
    }
  };

  const handleDeleteBlog = async (blogId) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/blogs/${blogId}`);
      fetchBlogs();
    } catch (error) {
      console.error("Failed to delete blog:", error);
      alert("Failed to delete blog");
    }
  };

  const handleCreateNewBlog = async () => {
    if (!newTitle.trim() || !newContent.trim()) {
      alert("Title and Content are required");
      return;
    }
    try {
      await axios.post(`http://localhost:5000/api/blogs`, {
        doctor_id: doctorId,
        title: newTitle,
        preview: newPreview,
        content: newContent,
      });
      setShowNewPostForm(false);
      setNewTitle("");
      setNewPreview("");
      setNewContent("");
      fetchBlogs();
    } catch (error) {
      console.error("Failed to create blog:", error);
      alert("Failed to create blog");
    }
  };

  function getFirstName(name) {
    if (!name) return "Dr.";
    const nameWithoutPrefix = name.replace(/^Dr\.?\s+/i, "");
    return nameWithoutPrefix.split(" ")[0] || "Dr.";
  }

  return (
    <div className="article-section">
      <div className="header-fixed">
        <h3 className="article-header">
          Health Blogs by {getFirstName(doctorName)}
        </h3>
        <button
          className="edit-btn-small"
          onClick={() => setShowNewPostForm(true)}
        >
          + Create New
        </button>
      </div>

      {showNewPostForm && (
        <div className="edit-blog-form" style={{ marginBottom: "20px" }}>
          <label>
            Title:
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Title"
            />
          </label>
          <label>
            Preview:
            <textarea
              value={newPreview}
              onChange={(e) => setNewPreview(e.target.value)}
              placeholder="Preview"
              rows={2}
            />
          </label>
          <label>
            Content:
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Content"
              rows={5}
            />
          </label>
          <div className="edit-buttons">
            <button onClick={handleCreateNewBlog}>Submit</button>
            <button onClick={() => setShowNewPostForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <p>Loading blogs...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : blogs.length === 0 ? (
        <p>No blogs found.</p>
      ) : (
        <div className="articles-scrollable">
          {blogs.map((blog) => (
            <div
              key={blog.blogId}
              className="article-card"
              onClick={() => toggleBlogExpand(blog.blogId)}
            >
              <div className="blog-header">
                <h4>{blog.TITLE}</h4>
                <span className="blog-date">{blog.createdAt}</span>
              </div>

              {expandedBlogId === blog.blogId ? (
                editMode === blog.blogId ? (
                  <div
                    className="edit-blog-form"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <label>
                      Title:
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title"
                      />
                    </label>

                    <label>
                      Preview:
                      <textarea
                        value={editPreview}
                        onChange={(e) => setEditPreview(e.target.value)}
                        placeholder="Preview"
                        rows={2}
                      />
                    </label>

                    <label>
                      Content:
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder="Content"
                        rows={5}
                      />
                    </label>

                    <div className="edit-buttons">
                      <button onClick={() => saveEditBlog(blog.blogId)}>
                        Save
                      </button>
                      <button onClick={cancelEdit}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="blog-content">{blog.CONTENT}</p>
                    <div className="blog-actions">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditBlog(blog);
                        }}
                        className="edit-btn-small"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteBlog(blog.blogId);
                        }}
                        className="delete-btn"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )
              ) : (
                <p>{blog.PREVIEW}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
