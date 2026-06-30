export const uid = () => Math.random().toString(36).slice(2, 10);

export function emptyTopic(level = "topic") {
  return {
    id: uid(),
    heading: level === "topic" ? "New Topic" : "New Subtopic",
    text: "",
    images: [],
    subtopics: [],
  };
}
