const BASE = "/api";

export async function listCourses() {
  const r = await fetch(`${BASE}/courses`);
  return r.json();
}

export async function getCourse(id) {
  const r = await fetch(`${BASE}/courses/${id}`);
  return r.json();
}

export async function createCourse(title) {
  const r = await fetch(`${BASE}/courses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  return r.json();
}

export async function saveCourse(id, doc) {
  const r = await fetch(`${BASE}/courses/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(doc),
  });
  return r.json();
}

export async function deleteCourse(id) {
  const r = await fetch(`${BASE}/courses/${id}`, { method: "DELETE" });
  return r.json();
}

export async function uploadImage(file) {
  const fd = new FormData();
  fd.append("image", file);
  const r = await fetch(`${BASE}/upload`, { method: "POST", body: fd });
  return r.json();
}
