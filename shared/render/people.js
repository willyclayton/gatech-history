// The clothes: any project gives its own by the same names. h: four chances of 0 to 1 for this one person; p: where he sits, world metres.
// No cloth under about 0.04, however black it looks in a photograph: that black has its shade in it already.
export const PLAIN_CLOTHES = /* glsl */`
  vec3 fanPick(float h, vec3 a, vec3 b, vec3 c, vec3 d) { return h < 0.4 ? a : h < 0.65 ? b : h < 0.85 ? c : d; }
  float fanHat() { return 0.3; }
  float fanSuit() { return 0.3; }   // (of those in a dark top, how many wear it open over a white shirt, with a tie)
  vec3 fanTop(vec4 h, vec3 p) { return fanPick(h.x, vec3(0.62, 0.61, 0.58), vec3(0.08, 0.11, 0.2), vec3(0.42, 0.13, 0.1), vec3(0.3, 0.32, 0.33)) * (0.8 + 0.4 * h.z); }
  vec3 fanLegs(vec4 h, vec3 top) { return fanPick(h.y, vec3(0.1, 0.13, 0.2), vec3(0.4, 0.34, 0.25), vec3(0.06), vec3(0.3)); }
  vec3 fanSkin(vec4 h) { return mix(vec3(0.55, 0.34, 0.24), vec3(0.13, 0.07, 0.045), h.y * h.y); }
  vec3 fanHair(vec4 h) { return fanPick(h.z, vec3(0.05, 0.042, 0.038), vec3(0.09, 0.06, 0.04), vec3(0.26, 0.17, 0.08), vec3(0.4)); }
  vec3 fanCap(vec4 h) { return fanPick(fract(h.w * 7.0), vec3(0.6), vec3(0.06, 0.08, 0.15), vec3(0.4, 0.1, 0.08), vec3(0.45, 0.36, 0.16)); }`;

// (before FANS: HASH, the clothes, and these)
export const FANS_NEEDS = 'uniform float uFill, uBreeze; uniform vec3 uTopM; const float guest = 0.0;';

// A spectator painted on the steps (rows.js), for where no figure is drawn: four rounded bodies to a seat (head, shoulders, trunk,
// lap), met by the line of sight itself, so that they stand up off the steps, hide those behind and have a side to the sun from
// wherever they are seen. Figures drawn near by must follow the same rule of who has come (fanIn), or people move seats as one nears. Once a pixel takes in a good part of one,
// their mean; once it takes in several, one tone for the lot, its difference from the rest less with their number, as an average's is.
//  F: the place met, in rows and rises; T: a tread and a rise, metres; d: the line of sight, metres (into the stand, up, along);
//  plan: the tunnels' rows and spacing; px: metres to a pixel; lean: how much `along` runs on with a metre straight back (0, but beside a bend whose places are counted
//  on the slant: left out, the people of the rows before and behind are looked for metres away and come out as long streaks). Out: the light it sends back, its normal, the share of the light that gets to it
export const FANS = /* glsl */`
  float fanBall(vec3 o, vec3 d, vec3 r) { o /= r; d /= r; float a = dot(d, d), b = dot(o, d), q = b * b - a * (dot(o, o) - 1.0); return q < 0.0 ? 1e5 : (-b - sqrt(q)) / a; }
  bool fanIn(vec2 cell, float aU, float every, vec4 plan) {
    if (cell.x < -0.5 || (0.5 - abs(fract(aU + 0.5) - 0.5)) * every < 0.54) return false;
    if (plan.w > 0.5 && cell.x >= plan.y && cell.x < plan.y + plan.z && abs(fract((cell.y + 0.5) * 0.5 / plan.w + 0.5) - 0.5) * plan.w < 1.75) return false;
    return hCrowd(cell) < uFill + min(uFill, 1.0 - uFill) * 0.85 * (hCrowd(vec2(cell.x + 3.0, floor(cell.y / 3.0))) + hCrowd(vec2(floor(cell.x / 5.0) + 91.0, floor(cell.y / 13.0))) - 1.0);
  }
  vec4 fanOwn(vec2 c) { return vec4(hCrowd(c + 17.0), hCrowd(c + 31.0), hCrowd(c + 53.0), hCrowd(c + 67.0)); }
  float fans(vec2 F, vec2 T, vec3 d, float along, float aisleU, float every, vec4 plan, float px, float reach, float lean, vec3 at, out vec3 col, out vec3 n, out float lit) {
    col = vec3(0.0); n = vec3(0.0, 1.0, 0.0); lit = 1.0;
    float near = 1.0 - smoothstep(0.17, 0.42, px), K = 0.0, dir = d.x > 0.0 ? -1.0 : 1.0, k0 = floor(F.x + 0.002 * dir);
    if (near > 0.0) {
      float best = 1e4, dd = max(dot(d.xy, d.xy), 1e-3); vec4 own; vec3 hit = vec3(0.0), hr = vec3(1.0), body = vec3(0.0); float part = -1.0, up = 0.0, tall = 1.0, first = 0.0;
      // (looked at along the slope, heads stand before the steps five or six rows behind them: the five rows from the first head in the way)
      // (but at the foot of the stand nobody hides the front row's laps: never past the fifth row)
      float i0 = min(max(0.0, floor(1.42 / max(T.y - T.x * d.y / max(abs(d.x), 0.05), 0.17)) - 3.0), max(0.0, k0 - 4.0)) * step(0.0, d.x);
      for (int i = 0; i < 5; i++) {
        float k = k0 + dir * (i0 + float(i)); vec3 S = vec3((k + 0.7 - F.x) * T.x, (k - F.y) * T.y, 0.0);
        float t = dot(S.xy + vec2(0.0, 0.85), d.xy) / dd; if (t < -reach || t > 0.6) continue;
        float on = along + lean * S.x; vec2 cell = vec2(k, floor((on + d.z * t) / 0.5)); float mid = (cell.y + 0.5) * 0.5;
        if (!fanIn(cell, aisleU + (mid - on) / every, every, plan)) continue;
        vec4 h = fanOwn(cell); float h5 = fract(h.x * 7.7 + h.w * 3.1), h6 = fract(h.y * 9.1 + h.z * 4.3), stood = step(0.93, fract(h.x * 23.3 + h.w * 11.9)) * 0.42, big = 0.9 + 0.17 * h5;
        S.z = mid - on + (fract(h.x * 9.7 + h.z * 5.3) - 0.5) * 0.16; S.x += (fract(h.y * 7.9 + h.w * 3.7) - 0.4) * 0.2; S.y += stood;
        float lean = 0.2 * (h.x - 0.5) + 0.05 * sin(uBreeze * (0.5 + 0.9 * h6) + h5 * 40.0), bow = -0.16 * h6 * (1.0 - step(0.1, stood));
        vec3 c[5], r[5];
        c[0] = S + vec3(bow - 0.03, 1.2 * big, lean); r[0] = vec3(0.115, 0.14, 0.098);
        c[1] = S + vec3(bow * 0.8, 0.92 * big, lean * 0.7); r[1] = vec3(0.12, 0.17, 0.215);
        c[2] = S + vec3(bow * 0.4, 0.71 * big, lean * 0.35); r[2] = vec3(0.15, 0.35, 0.203);
        bool up_ = stood > 0.1; float side = S.z - d.z / d.x * (S.x - 0.36) < 0.0 ? 0.088 : -0.088;   // (of the two shins the one on this side of the sight line)
        c[3] = S + (up_ ? vec3(0.0, 0.05, side) : vec3(-0.17, 0.49, 0.0)); r[3] = up_ ? vec3(0.12, 0.56, 0.095) : vec3(0.27, 0.1, 0.18);
        c[4] = S + vec3(-0.36, 0.22, side); r[4] = up_ ? vec3(1e-3) : vec3(0.075, 0.3, 0.07);
        for (int j = 0; j < 5; j++) { float q = fanBall(-c[j], d, r[j]); if (q < best && q > -reach && q < 0.02) { best = q; hit = d * q - c[j]; hr = r[j]; part = float(j); own = h; up = d.y * q - S.y + stood; body = d * q - S - vec3(bow * 0.55, 0.0, lean * 0.55); tall = big; first = step(k, 0.5) * step(0.0, d.x); } }
      }
      if (part > -0.5) {
        K = near; n = normalize(hit / (hr * hr)); vec3 e = hit / hr, top = fanTop(own, at);
        // (chest and shoulders shaded as one body, or they lie on each other like two stones; from here on heights as if all were as tall)
        float w = abs(body.z), y = body.y / tall, soft = 0.012 + px, cloth = 1.0;
        if (part > 0.5 && part < 2.5) {
          n = normalize(n * 0.3 + normalize(vec3(body.x / 0.024, (body.y - 0.74 * tall) / 0.17, body.z / 0.05)));
          float dark = dot(top, vec3(0.33)), vee = 0.012 + 0.21 * (y - 0.72);   // (a jacket open on a white shirt, and a tie)
          if (body.x < 0.0 && dark < 0.09 && own.y < 0.75 && fract(own.x * 31.7 + own.z * 3.7) < fanSuit()) { float in_ = 1.0 - smoothstep(vee - soft, vee + soft, w); top = mix(top, mix(vec3(0.5, 0.49, 0.47), top * 0.6 + vec3(0.03, 0.008, 0.01), 1.0 - smoothstep(0.012, 0.012 + soft, w)), in_ * step(0.72, y)); }
          cloth = 1.0 - 0.5 * (1.0 - smoothstep(0.0, soft + 0.006, abs(w - 0.142 - 0.05 * max(0.0, 0.8 - y)))) * step(y, 0.93);   // (the line where the arm lies against the side)
          if (y < 0.76 && w > 0.142 && own.z > 0.6) top = fanSkin(own);   // (short sleeves)
        }
        // (the face to the field, hair or hat over and behind it)
        col = part < 0.5 ? (e.x < -0.12 && e.y < 0.42 && e.y > -0.9 || e.y < -0.55 ? fanSkin(own) : own.w < fanHat() ? fanCap(own) : fanHair(own)) : part < 2.5 ? top : fanLegs(own, top);
        if (part > 2.5 && part < 3.5 && e.x > -0.75 && abs(abs(e.z) - 0.55) < 0.25 && own.z > 0.6) col = fanSkin(own);   // (hands and arms in the lap)
        lit = mix(mix(0.16, 0.7, first), 1.0, smoothstep(0.5, 1.12, up));   // (laps and chests lie in the shade of the row before)
        if (part > 0.5) { col *= cloth; if (part < 2.5) lit *= 0.5 + 0.5 * smoothstep(0.03, 0.13, length(vec2(w, y - 1.1))); }   // (and the throat in the chin's)
      }
    }
    if (near < 1.0) {
      float g = exp2(max(0.0, floor(log2(px / 0.36)))); vec2 cell = vec2(k0, floor(along / 0.5)), many = floor(cell / g) * g;
      if (fanIn(cell, aisleU, every, plan)) {
        vec4 h = fanOwn(many); vec3 top = fanTop(h, at), mean = guest > 0.5 ? top : mix(uTopM, top, 1.0 / g);
        vec3 far = mean * 0.66 + fanSkin(h) * 0.16 + fanHair(h) * 0.08 + fanLegs(h, top) * 0.1; float f = 1.0 - near, A = max(K + f, 1e-3);
        col = (col * K + far * f) / A; n = normalize(n * K + (normalize(vec3(-d.x, 0.35 - d.y, -d.z))) * f); 
        // (from far off a crowd is a sixth as bright as its clothes in full sun: each stands in the next one's shade. Few are bright, many dark:
        // in a photograph of 2007 half of a full stand in the sun is under a tenth of a white wall beside it, and one part in twenty as white as the wall)
        float own = hCrowd(many + 7.0); lit = (lit * K + mix(0.17, 0.02 + 0.6 * own * own * own, 1.0 / g) * f) / A; K = min(A, 1.0);
      }
    }
    return K;
  }`;
