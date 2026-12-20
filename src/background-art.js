// Select an illustration only when its place, season, weather and lighting fit.
// The story's existing background IDs and save format remain unchanged.
export function selectBackgroundArt(scene, chapter) {
  if (!scene || !chapter || scene.weather !== "晴") return "";
  const location = scene.location || "";
  const season = chapter.season;
  const month = chapter.date?.slice(5, 7);

  if (scene.background === "classroom" && season === "春" &&
      (location.includes("班") || location.includes("教室"))) {
    return "classroom-spring";
  }
  if (scene.background === "road" && season === "春" && month === "04" &&
      ["校門・夕映坂", "校門外"].includes(location)) {
    return "school-gate-spring";
  }
  if (scene.background === "road" && season === "夏" && location === "夕映坂" &&
      ["黃昏", "日落"].includes(scene.time)) {
    return "yuuei-slope-summer";
  }
  if (scene.background === "sea" && season === "夏" && location === "海灣沙灘" &&
      scene.time === "午後") {
    return "sea-summer";
  }
  if (scene.background === "park" && location.startsWith("朝凪公園")) {
    if (season === "春") return "asanagi-park-spring";
    if (season === "冬" && scene.time === "午後") return "asanagi-park-winter";
  }
  return "";
}
