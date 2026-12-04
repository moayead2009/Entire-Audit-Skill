# Reproducing the synthetic demonstration
The published GIF is a historical, labeled RC.1 demonstration; it is not a native agent audit. Use Node 22+, a locally installed Chrome/Chromium executable supporting headless flags, Python 3 and Pillow 11.2.1 (the original generation environment). Record actual versions; fonts/browser/platform can change pixel hashes.
Use a private disposable directory and a Python virtual environment for optional image-generation dependencies. Inspect scripts before execution.
1. Run npm ci --ignore-scripts, npm run validate, npm test.
2. Set CHROME_BIN to the actual installed executable and run node scripts/capture-demo.mjs /private/disposable/captures. The fixture binds loopback only; Chrome uses a temporary profile and a dead outbound proxy. Capture PNG/DOM/logs; inspect for actual target and expected dimensions.
3. Install the optional pinned Pillow dependency from requirements-demo.txt in the disposable environment only if authorized. Run python scripts/make-demo.py /private/disposable/captures. It writes assets/demo.gif and assets/social-preview.png; do not publish changed artwork without reviewing.
4. Record exact versions, output sizes, hashes and test results. The GIF shows selected synthetic HTTP observations and report illustration, not certification. If Chrome is unavailable, record Blocked; do not fabricate screenshots.
