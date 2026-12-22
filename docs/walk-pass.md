# Campus rendering and navigation

1. Measure construction timing and check the opening camera.
2. Improve the sequence of construction and facade finishes.
3. Tune street-level movement and give Walk a visible control.
4. Check desktop and phone layouts, exercise playback and record limits.

## Progress and findings

- [x] Timing and camera. A 0.85-year build at 2.2 years per second lasted just 0.39 seconds. Normal playback now takes 1.06 seconds per build (0.8 years per second). The speed selector still offers triple and one-third speed. The tour has independent timing.
- [x] Construction and facade. Rounding up the current floor made a full storey appear immediately. Interpolating each floor with a short hold gives the frame and shadow the same rising silhouette. Lower walls finish ahead of upper walls. Recess shading uses the existing window dimensions. These stages illustrate construction and do not assert start dates. Undated records still appear whole.
- [x] View and movement. Previously the follower used only the planned camera distance. It now eases toward the planned elevation too, with a closer opening composition through 1892. Walk sits between Explore and Fly. Keyboard and joystick movement share acceleration and faster braking. Reduced motion bypasses that ramp. Walking figures use opposing shoulder and hip rotation.
- [x] Toolbar layout. Chromium reported no toolbar overflow at 320, 375, 390, 768, 800, 861, 900, 960, 1100 and 1280 CSS pixels.

## Repeatable checks

Run bash tests/walk-pass.sh from a scratch directory using the repository's Playwright setup. Inspect walk-phone.png for obstructions. For playback, open the main campus, press Play and check the first two buildings at 1887.5, then pause at 1888. Drag to take over the camera. Repeat in portrait and with reduced motion enabled.

Screen emulation does not measure mobile GPU performance. Next, measure frame times and thermal slowdown during a sustained walk on physical phones and desktop hardware before setting a graphics budget.

## Browser results

- [x] Headless Chromium, low quality. At 1887.56 the opening camera framed the Hill with the first buildings in progress. The count refers to completed buildings.
- [x] At 390 × 844 with mouse and keyboard, Walk entered street view, moved 0.73 m with half a second of forward input and settled after release. The minimap initially obscured the year. After the CSS adjustment a separate layout check measured positive clearance at 320, 390, 768 and 1024 px.
- [ ] Verify on physical touch hardware. No frame-rate claims from software rendering.

## Street detail follow-up

- [x] Entrances. Retain the generated openings and add shaded recesses, pulls, thresholds and a rail below the transom. Fine details fade with distance. Door fittings are illustrative and do not identify accessible entrances.
- [x] Trees. Near trees bend with height and share the grass animation clock. Each tree has its own rotation, so a world-space wind must be transformed into the local axes. Apply it in the depth pass too. Fade to stationary foliage from 85 to 155 metres. Reduced motion holds the wind clock still.
- [x] People. Standing pairs share a route phase, which lets gestures alternate without extra per-person storage. Seated people shift posture.
- [x] Adaptive detail. At level two switch from individual stadium fans to the seat shader. At level three retain pedestrian cells within 75 metres of their bounding spheres instead of hiding the entire group. This is a cell cutoff, not a guarantee about each person's distance. Measure the tradeoff on actual phones.

The 390 × 844 Chromium fallback check entered Walk and retained 12 visible pedestrian cells out of 218 at detail level three. The minimap cleared the year bar. Repeat with tests/street-detail.sh from a scratch directory. This checks visibility rather than frame rate.

Street inspection also revealed noisy blinds. The building style, random seed, storey height and record ID are constant across each triangle. Interpolating the seed can amplify tiny precision differences into different random choices within a single window. Use flat interpolation for vLook and keep the actual wall coordinates interpolated.
