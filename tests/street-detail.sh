#!/usr/bin/env bash
set -eu
node "$(dirname "$0")/probe.js" 'gatech/?still=1&year=2026&q=low' street-detail.png '
document.getElementById("loading").style.display = "none";
document.querySelector("#modeSeg [data-v=walk]").click();
const G = {level:0,base:app.renderer.getPixelRatio()};
for(let i=0;i<3;i++) app.lighten(G,true);
app.onFrame(1/30);
const cells = app.lod.meshes.filter(c=>c.parent===app.people);
if (!cells.length || !app.people.visible || cells.some(c=>c.far>75) || !cells.some(c=>c.mesh?.visible)) throw Error("Pedestrian fallback");
return {mode:app.state.mode, cells:cells.length, visible:cells.filter(c=>c.mesh?.visible).length};
' 390 844
