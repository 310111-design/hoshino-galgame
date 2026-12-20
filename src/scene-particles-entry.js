import { createSceneParticles } from "./scene-particles.js";

createSceneParticles({
  stage: document.getElementById("stage"),
  effect: document.getElementById("scene-effect"),
  screen: document.getElementById("game-screen"),
  document,
  window
});
