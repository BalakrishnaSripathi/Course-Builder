import React, { useState } from "react";

export default function Sidebar({ courses, activeId, onSelect, onCreate, onDelete }) {
  const [title, setTitle] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate(title.trim());
    setTitle("");
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">CB</span>
        <span className="brand-name">Course Builder</span>
      </div>

      <form className="new-course-form" onSubmit={submit}>
        <label>Course title</label>
        <input
          placeholder="e.g. Introduction to Botany"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          + Create course
        </button>
      </form>

      <div className="course-list">
        <div className="course-list-label">Your courses (1 file each)</div>
        {courses.length === 0 && <div className="empty-note">No courses yet.</div>}
        {courses.map((c) => (
          <div key={c.id} className={`course-item ${c.id === activeId ? "active" : ""}`}>
            <button type="button" className="course-item-btn" onClick={() => onSelect(c.id)}>
              <span className="course-item-title">{c.title}</span>
              <span className="course-item-file">{c.id}.json</span>
            </button>
            <button type="button" className="course-item-delete" onClick={() => onDelete(c.id)} title="Delete course file">
              ✕
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}
