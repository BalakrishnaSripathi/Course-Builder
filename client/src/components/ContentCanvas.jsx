import React, { useRef, useState } from "react";

export default function ContentCanvas({ text, images, onChangeText, onChangeImages, onUploadImage }) {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const dragState = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleAddImageClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await onUploadImage(file);
      const newImage = {
        id: Math.random().toString(36).slice(2, 9),
        url,
        x: 24,
        y: 24,
        width: 220,
      };
      onChangeImages([...images, newImage]);
    } finally {
      setUploading(false);
    }
  };

  const startDrag = (e, imgId) => {
    e.preventDefault();
    e.stopPropagation();
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const img = images.find((i) => i.id === imgId);
    dragState.current = {
      id: imgId,
      offsetX: e.clientX - canvasRect.left - img.x,
      offsetY: e.clientY - canvasRect.top - img.y,
    };
    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", stopDrag);
  };

  const onDrag = (e) => {
    if (!dragState.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const { id, offsetX, offsetY } = dragState.current;
    let x = e.clientX - canvasRect.left - offsetX;
    let y = e.clientY - canvasRect.top - offsetY;
    x = Math.max(0, Math.min(x, canvasRect.width - 40));
    y = Math.max(0, Math.min(y, canvasRect.height - 40));
    onChangeImages(images.map((i) => (i.id === id ? { ...i, x, y } : i)));
  };

  const stopDrag = () => {
    dragState.current = null;
    window.removeEventListener("mousemove", onDrag);
    window.removeEventListener("mouseup", stopDrag);
  };

  const resizeImage = (id, delta) => {
    onChangeImages(
      images.map((i) =>
        i.id === id ? { ...i, width: Math.max(60, Math.min(720, i.width + delta)) } : i
      )
    );
  };

  const removeImage = (id) => {
    onChangeImages(images.filter((i) => i.id !== id));
  };

  return (
    <div className="content-canvas-wrap">
      <div className="canvas-toolbar">
        <button type="button" className="btn-ghost" onClick={handleAddImageClick} disabled={uploading}>
          {uploading ? "Uploading…" : "+ Insert image"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
        <span className="canvas-hint">Drag an inserted image anywhere over the text, like a Word document.</span>
      </div>
      <div className="content-canvas" ref={canvasRef}>
        <textarea
          className="content-text"
          placeholder="Write the topic content here…"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
        />
        {images.map((img) => (
          <div
            key={img.id}
            className="floating-image"
            style={{ left: img.x, top: img.y, width: img.width }}
            onMouseDown={(e) => startDrag(e, img.id)}
          >
            <img src={img.url} alt="" draggable={false} />
            <div className="image-controls">
              <button type="button" onMouseDown={(e) => e.stopPropagation()} onClick={() => resizeImage(img.id, -30)}>
                −
              </button>
              <button type="button" onMouseDown={(e) => e.stopPropagation()} onClick={() => resizeImage(img.id, 30)}>
                +
              </button>
              <button
                type="button"
                className="img-remove"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={() => removeImage(img.id)}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
