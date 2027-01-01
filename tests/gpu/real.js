// Preload for the tests in tests/: their browser is the installed Chrome on the real graphics card. node -r ./tests/gpu/real.js tests/tour_test.js main tour
const pw = require('playwright'), L = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = (o = {}) => L({ ...o, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: [...(o.args || []), '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
