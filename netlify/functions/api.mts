import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { eq, desc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { courses } from "../../db/schema.js";

const json = (body: unknown, init?: ResponseInit) => Response.json(body, init);

const slugify = (value: string) =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "course";

const toCourseDocument = (course: typeof courses.$inferSelect) => ({
  id: course.id,
  title: course.title,
  topics: course.topics ?? [],
  createdAt: course.createdAt.toISOString(),
  updatedAt: course.updatedAt.toISOString(),
});

const getCourse = async (id: string) => {
  const [course] = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
  return course;
};

const createUniqueId = async (title: string) => {
  const base = slugify(title);
  let id = base;
  let index = 1;

  while (await getCourse(id)) {
    id = `${base}-${index++}`;
  }

  return id;
};

const contentTypeFor = (key: string) => {
  const extension = key.split(".").pop()?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "gif") return "image/gif";
  if (extension === "webp") return "image/webp";
  if (extension === "svg") return "image/svg+xml";
  return "image/png";
};

const handleCourses = async (req: Request) => {
  if (req.method === "GET") {
    const rows = await db.select().from(courses).orderBy(desc(courses.updatedAt));
    return json(
      rows.map((course) => ({
        id: course.id,
        title: course.title,
        updatedAt: course.updatedAt.toISOString(),
      }))
    );
  }

  if (req.method === "POST") {
    const { title } = await req.json().catch(() => ({ title: "" }));
    if (!title || !title.trim()) {
      return json({ error: "Title required" }, { status: 400 });
    }

    const now = new Date();
    const [course] = await db
      .insert(courses)
      .values({
        id: await createUniqueId(title),
        title: title.trim(),
        topics: [],
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return json(toCourseDocument(course), { status: 201 });
  }

  return json({ error: "Method not allowed" }, { status: 405 });
};

const handleCourse = async (req: Request, id: string) => {
  const course = await getCourse(id);

  if (req.method === "GET") {
    if (!course) return json({ error: "Not found" }, { status: 404 });
    return json(toCourseDocument(course));
  }

  if (req.method === "PUT") {
    if (!course) return json({ error: "Not found" }, { status: 404 });

    const incoming = await req.json();
    const now = new Date();
    const [updated] = await db
      .update(courses)
      .set({
        title: String(incoming.title || course.title).trim() || course.title,
        topics: Array.isArray(incoming.topics) ? incoming.topics : [],
        updatedAt: now,
      })
      .where(eq(courses.id, id))
      .returning();

    return json(toCourseDocument(updated));
  }

  if (req.method === "DELETE") {
    await db.delete(courses).where(eq(courses.id, id));
    return json({ ok: true });
  }

  return json({ error: "Method not allowed" }, { status: 405 });
};

const handleUpload = async (req: Request) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  const form = await req.formData();
  const file = form.get("image");
  if (!(file instanceof File)) {
    return json({ error: "No file" }, { status: 400 });
  }

  const rawExtension = file.name.includes(".") ? file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") : "";
  const extension = rawExtension || "png";
  const key = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const store = getStore("course-images");
  await store.set(key, await file.arrayBuffer());

  return json({ url: `/api/images/${key}` });
};

const handleImage = async (key: string) => {
  const store = getStore("course-images");
  const blob = await store.get(key, { type: "blob" });
  if (!blob) return new Response("Not found", { status: 404 });

  return new Response(blob.stream(), {
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Type": contentTypeFor(key),
    },
  });
};

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/$/, "");

  if (path === "/api/courses") return handleCourses(req);
  if (path === "/api/upload") return handleUpload(req);
  if (path.startsWith("/api/images/")) return handleImage(decodeURIComponent(path.slice("/api/images/".length)));

  const courseId = context.params.id;
  if (courseId) return handleCourse(req, courseId);

  return json({ error: "Not found" }, { status: 404 });
};

export const config: Config = {
  path: ["/api/courses", "/api/courses/:id", "/api/upload", "/api/images/:key"],
};
