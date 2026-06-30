import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "./components/Sidebar.jsx";
import TopicNode from "./components/TopicNode.jsx";
import { listCourses, getCourse, createCourse, saveCourse, deleteCourse, uploadImage } from "./api.js";
import { emptyTopic } from "./utils.js";

export default function App() {
  const [courses, setCourses] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [doc, setDoc] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const refreshList = useCallback(async () => {
    const list = await listCourses();
    setCourses(list);
    return list;
  }, []);

  useEffect(() => {
    (async () => {
      const list = await refreshList();
      if (list.length) {
        await openCourse(list[0].id);
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCourse = async (id) => {
    const data = await getCourse(id);
    setActiveId(id);
    setDoc(data);
  };

  const handleCreate = async (title) => {
    const created = await createCourse(title);
    await refreshList();
    setActiveId(created.id);
    setDoc(created);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course and its local file? This cannot be undone.")) return;
    await deleteCourse(id);
    const list = await refreshList();
    if (activeId === id) {
      if (list.length) await openCourse(list[0].id);
      else {
        setActiveId(null);
        setDoc(null);
      }
    }
  };

  const handleSave = async () => {
    if (!doc) return;
    setStatus("Saving…");
    const saved = await saveCourse(activeId, doc);
    setDoc(saved);
    await refreshList();
    setStatus("Saved to " + activeId + ".json");
    setTimeout(() => setStatus(""), 2000);
  };

  const addTopic = () => {
    setDoc({ ...doc, topics: [...doc.topics, emptyTopic("topic")] });
  };

  const changeTopic = (idx, updated) => {
    const next = [...doc.topics];
    next[idx] = updated;
    setDoc({ ...doc, topics: next });
  };

  const deleteTopic = (idx) => {
    setDoc({ ...doc, topics: doc.topics.filter((_, i) => i !== idx) });
  };

  if (loading) {
    return <div className="loading-screen">Loading course library…</div>;
  }

  return (
    <div className="app-shell">
      <Sidebar
        courses={courses}
        activeId={activeId}
        onSelect={openCourse}
        onCreate={handleCreate}
        onDelete={handleDelete}
      />

      <main className="main-panel">
        {!doc ? (
          <div className="no-course">
            <h1>Start your first course</h1>
            <p>Enter a course title on the left. Each course is saved as its own local JSON file on disk.</p>
          </div>
        ) : (
          <>
            <header className="doc-header">
              <input
                className="course-title-input"
                value={doc.title}
                onChange={(e) => setDoc({ ...doc, title: e.target.value })}
              />
              <div className="doc-header-actions">
                <span className="save-status">{status}</span>
                <button type="button" className="btn-primary" onClick={handleSave}>
                  Save course
                </button>
              </div>
            </header>

            <div className="topics-area">
              {doc.topics.length === 0 && (
                <div className="empty-note">No topics yet. Add your first topic below.</div>
              )}
              {doc.topics.map((topic, idx) => (
                <TopicNode
                  key={topic.id}
                  topic={topic}
                  depth={0}
                  onChange={(updated) => changeTopic(idx, updated)}
                  onDelete={() => deleteTopic(idx)}
                  onUploadImage={uploadImage}
                />
              ))}
              <button type="button" className="btn-primary add-topic-btn" onClick={addTopic}>
                + Add topic
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
