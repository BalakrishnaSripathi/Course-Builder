import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const COURSES_DIR = path.join(DATA_DIR, "courses");
const IMAGES_DIR = path.join(DATA_DIR, "images");

for (const dir of [DATA_DIR, COURSES_DIR, IMAGES_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/images", express.static(IMAGES_DIR));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, IMAGES_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `img_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`);
  },
});
const upload = multer({ storage });

const slugify = (str) =>
  str
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "course";

const courseFile = (id) => path.join(COURSES_DIR, `${id}.json`);

// List all courses (id + title only)
app.get("/api/courses", (req, res) => {
  const files = fs.readdirSync(COURSES_DIR).filter((f) => f.endsWith(".json"));
  const courses = files.map((f) => {
    const data = JSON.parse(fs.readFileSync(path.join(COURSES_DIR, f), "utf-8"));
    return { id: data.id, title: data.title, updatedAt: data.updatedAt };
  });
  res.json(courses);
});

// Get single course (full document)
app.get("/api/courses/:id", (req, res) => {
  const file = courseFile(req.params.id);
  if (!fs.existsSync(file)) return res.status(404).json({ error: "Not found" });
  res.json(JSON.parse(fs.readFileSync(file, "utf-8")));
});

// Create new course -> creates its own local file
app.post("/api/courses", (req, res) => {
  const { title } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: "Title required" });
  let id = slugify(title);
  let n = 1;
  while (fs.existsSync(courseFile(id))) {
    id = `${slugify(title)}-${n++}`;
  }
  const doc = {
    id,
    title: title.trim(),
    topics: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(courseFile(id), JSON.stringify(doc, null, 2));
  res.json(doc);
});

// Save (overwrite) a course document - topics/subtopics/content/images
app.put("/api/courses/:id", (req, res) => {
  const file = courseFile(req.params.id);
  if (!fs.existsSync(file)) return res.status(404).json({ error: "Not found" });
  const incoming = req.body;
  const doc = {
    ...incoming,
    id: req.params.id,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(file, JSON.stringify(doc, null, 2));
  res.json(doc);
});

// Delete a course (deletes its local file)
app.delete("/api/courses/:id", (req, res) => {
  const file = courseFile(req.params.id);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  res.json({ ok: true });
});

// Upload an image used inside topic/subtopic content
app.post("/api/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  res.json({ url: `/images/${req.file.filename}` });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Course Builder API running on http://localhost:${PORT}`);
  console.log(`Each course is stored as its own JSON file in: ${COURSES_DIR}`);
});
