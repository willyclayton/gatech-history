#!/usr/bin/env bash
set -eu
node "$(dirname "$0")/probe.js" 'gatech/?still=1&q=low&year=2026' walk-phone.png '
document.querySelector("#loading").style.display = "none";
document.querySelector("#modeSeg [data-v=walk]").click();
const w = app.walk;
if (app.state.mode !== "walk") throw Error("Walk did not start");
const start = w.feet.clone();
w.keys.add("KeyW");
for(let i=0;i<30;i++) w.update(1/60);
w.keys.clear();
for(let i=0;i<30;i++) w.update(1/60);
if (w.forward > 0.001 || !Number.isFinite(w.feet.y)) throw Error("Walk did not settle");
return {distance:w.feet.distanceTo(start), mode:app.state.mode};
' 390 844
