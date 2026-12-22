// One WebGL scene, two stills. Only changing a year needs another render.
// Both renders use exactly the same camera, even if a later building occupies it.
import { YEAR0, YEAR1, MILESTONES } from './data/site.js';

export function bindComparison(app) {
  const el = id => document.getElementById(id);
  const dialog = el('comparison'), split = el('compareSplit');
  const inputs = [...dialog.querySelectorAll('select')];
  const canvases = [el('leftYear'), el('rightYear')];
  const milestones = new Map(MILESTONES.map(m => [m.y, m.label]));
  let previousRest, camera;
  function divide() {
    dialog.style.setProperty('--split', split.value + '%');
    split.setAttribute('aria-valuetext', split.value + '% of the left image');
  }
  split.oninput = divide;
  dialog.onkeydown = event => event.stopPropagation();
  dialog.onclose = () => {
    app.rest = previousRest;
    for (const c of canvases) c.width = c.height = 0;
  };
  function draw(index) {
    const year = Number(inputs[index].value);
    const canvas = canvases[index], source = app.renderer.domElement;
    const scale = Math.min(1, 2048 / Math.max(source.width, source.height));
    canvas.width = Math.round(scale * source.width);
    canvas.height = Math.round(scale * source.height);
    app.renderYear(year, camera);
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
    const count = app.clock.count(year);
    dialog.querySelectorAll('output')[index].textContent = count + ' campus building' + (count === 1 ? '' : 's');
  }
  function refresh(indices) {
    const original = app.clock.year;
    try {
      for (const i of indices) draw(i);
    } finally {
      app.syncYear(original);
      app.renderer.shadowMap.needsUpdate = true;
    }
  }
  inputs.forEach((input, i) => {
    for (let y = YEAR0; y <= YEAR1; y++) {
      const note = milestones.get(y);
      input.add(new Option(note ? y + ' · ' + note : y, y));
    }
    input.onchange = () => refresh([i]);
  });
  el('compareBtn').onclick = () => {
    if (app.blueprint.active) app.toggleBlueprint(false);
    if (app.fly) { app.ui.toast('Wait for the camera to settle, then compare.'); return; }
    app.wantPlay = false;
    app.clock.pause();
    app.setOrbiting(false);
    const year = Math.min(YEAR1, Math.floor(app.clock.year));
    inputs[0].value = year === YEAR1 ? 1913 : year;
    inputs[1].value = YEAR1;
    camera = app.camera.clone();
    // Drop any offset used to keep an open information card clear of the subject.
    camera.clearViewOffset();
    previousRest = app.rest;
    app.rest = true;
    split.value = 50;
    divide();
    dialog.showModal();
    refresh([0, 1]);
  };

  el('savePhoto').onclick = () => {
    el('scenePanel').hidePopover();
    if (app.blueprint.active) app.toggleBlueprint(false);
    const { renderer, scene, camera } = app;
    const year = Math.floor(app.clock.year);
    renderer.render(scene, camera);
    renderer.domElement.toBlob(blob => {
      if (!blob) return app.ui.toast('Unable to save this view.');
      const link = document.createElement('a');
      link.download = 'Georgia-Tech-' + year + '.png';
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  };
}
