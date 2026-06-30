import React, { useState } from "react";
import ContentCanvas from "./ContentCanvas.jsx";
import { emptyTopic } from "../utils.js";

export default function TopicNode({ topic, depth, onChange, onDelete, onUploadImage }) {
  const [open, setOpen] = useState(true);

  const update = (patch) => onChange({ ...topic, ...patch });

  const addSubtopic = () => {
    update({ subtopics: [...topic.subtopics, emptyTopic("subtopic")] });
  };

  const changeSubtopic = (idx, updated) => {
    const next = [...topic.subtopics];
    next[idx] = updated;
    update({ subtopics: next });
  };

  const deleteSubtopic = (idx) => {
    update({ subtopics: topic.subtopics.filter((_, i) => i !== idx) });
  };

  const HeadingTag = depth === 0 ? "h2" : depth === 1 ? "h3" : "h4";

  return (
    <div className={`topic-node depth-${depth}`}>
      <div className="topic-head">
        <button type="button" className="collapse-btn" onClick={() => setOpen((o) => !o)}>
          {open ? "▾" : "▸"}
        </button>
        <HeadingTag className="topic-heading-wrap">
          <input
            className={`topic-heading-input depth-${depth}`}
            value={topic.heading}
            onChange={(e) => update({ heading: e.target.value })}
          />
        </HeadingTag>
        <div className="topic-actions">
          {depth < 2 && (
            <button type="button" className="btn-ghost small" onClick={addSubtopic}>
              + Subtopic
            </button>
          )}
          <button type="button" className="btn-ghost small danger" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>

      {open && (
        <div className="topic-body">
          <ContentCanvas
            text={topic.text}
            images={topic.images}
            onChangeText={(text) => update({ text })}
            onChangeImages={(images) => update({ images })}
            onUploadImage={onUploadImage}
          />

          {topic.subtopics.length > 0 && (
            <div className="subtopics">
              {topic.subtopics.map((sub, idx) => (
                <TopicNode
                  key={sub.id}
                  topic={sub}
                  depth={depth + 1}
                  onChange={(updated) => changeSubtopic(idx, updated)}
                  onDelete={() => deleteSubtopic(idx)}
                  onUploadImage={onUploadImage}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
