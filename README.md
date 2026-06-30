# Course Builder

A simple React project for building course structures: enter a course title, add topics
and nested subtopics, write content, and place images anywhere over the content
(drag them freely, like inserting a floating image in Microsoft Word).

Each course is saved as **its own local JSON file** on disk, so your course library
is literally a folder of course documents — easy to back up, copy, or version control.

## Project layout

```
course-builder/
├── server/                 Express API — reads/writes the local course files
│   ├── server.js
│   └── data/
│       ├── courses/        One .json file per course (created automatically)
│       └── images/         Uploaded images referenced by courses
├── client/                 React app (Vite)
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── utils.js
│       └── components/
│           ├── Sidebar.jsx        Course list + "create course" form
│           ├── TopicNode.jsx      Recursive topic/subtopic heading + body
│           └── ContentCanvas.jsx  Text + freely draggable images
└── package.json            Convenience scripts to run both at once
```

## How it works

- **Course title first.** Type a title in the sidebar and click "Create course."
  This immediately creates `server/data/courses/<your-title>.json` — a real file
  on disk that represents that course.
- **Topics & subtopics.** Each course has a list of topics; each topic can have its
  own subtopics (up to 2 levels deep), each rendered as a Word-style heading
  (H2/H3/H4) above its content, exactly like a structured document outline.
- **Content with images.** Each topic/subtopic has a content area. Click
  "+ Insert image" to upload a picture, then drag it anywhere over the text —
  it floats freely and stays exactly where you drop it, the way Word lets you
  drag a picture over a paragraph. Use the +/− buttons to resize, and ✕ to remove.
- **Save course.** Click "Save course" to write the full topic tree (headings,
  text, and image positions) back to that course's own JSON file.

## Running it locally

Requires Node.js 18+.

```bash
# from the course-builder/ folder
npm install -g concurrently   # one-time, only if you don't have it
npm run install:all           # installs server + client dependencies
npm run dev                   # starts the API (port 4000) and the app (port 5173)
```

Then open **http://localhost:5173** in your browser.

If you'd rather run them separately:

```bash
cd server && npm install && npm start     # API on http://localhost:4000
cd client && npm install && npm run dev   # App on  http://localhost:5173
```

## Data format

Each course file looks like this:

```json
{
  "id": "introduction-to-botany",
  "title": "Introduction to Botany",
  "topics": [
    {
      "id": "a1b2c3d4",
      "heading": "Plant Anatomy",
      "text": "Plants are made up of...",
      "images": [
        { "id": "x1y2z3", "url": "/images/img_169..._1.png", "x": 24, "y": 80, "width": 220 }
      ],
      "subtopics": [
        { "id": "...", "heading": "Roots", "text": "...", "images": [], "subtopics": [] }
      ]
    }
  ],
  "createdAt": "2026-06-30T...",
  "updatedAt": "2026-06-30T..."
}
```

`x`, `y`, and `width` are the exact pixel position/size of each floating image
inside that topic's content box, so reopening the course restores the layout
exactly as you left it.
