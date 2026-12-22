#!/usr/bin/env bash
# Run from a scratch directory. Check the scene controls and render a fall evening.
set -eu
node "$(dirname "$0")/probe.js" 'gatech/?still=1&q=low&year=2026' scene.png '
const el = id => document.getElementById(id);
document.getElementById("loading").style.display = "none";
const panel = el("scenePanel");
const open = () => {
  el("sceneBtn").click();
  if (!panel.matches(":popover-open")) throw Error("Scene did not open");
};
open();
for (const phase of [-1, 0, 1]) {
  panel.querySelector(`[data-leaf="${phase}"]`).click();
  if (panel.querySelector("[aria-pressed=true]").dataset.leaf !== String(phase)) throw Error("Foliage");
}
panel.querySelector("[data-light=gold]").click();
if (Math.abs(app.sky.hours - app.sky.dayInfo().set + 1) > 0.06) throw Error("Golden hour");
open();
el("autoOrbit").click();
const start = app.camera.position.clone(), target = app.controls.target.clone();
app.onFrame(0.05);
if (start.distanceTo(app.camera.position) < 0.001 || target.distanceTo(app.controls.target) > 0.001) throw Error("Orbit");
window.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape"}));
if (app.orbiting) throw Error("Orbit did not stop");
return "Scene controls passed";
' 1060 680
