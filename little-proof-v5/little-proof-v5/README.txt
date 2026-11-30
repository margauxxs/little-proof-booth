LITTLE PROOF PH V5.0 — FISHEYE / POST-CAPTURE EDITOR
==================================================
This replaces V4 (and all earlier releases). Extract the ZIP first.

UPDATE YOUR EXISTING GITHUB + NETLIFY WEBSITE (QR sharing)
1. On Windows, right-click little-proof-v5.zip > Extract All. Open the extracted little-proof-v5 folder.
2. Open the GitHub repository already linked to your Netlify website (e.g. little-proof-ph-v4). You do NOT need a new repository or a new website.
3. In its Code tab, click Add file > Upload files. Drag ALL the CONTENTS of the extracted folder (public, netlify, package.json, netlify.toml, etc.) into GitHub. Do not upload the ZIP or put the contents inside another subfolder. Commit directly to main (or the branch configured on Netlify). If folder upload fails, use GitHub Desktop to copy the contents into the local repository and commit/push.
4. At app.netlify.com open the existing project > Deploys. Wait for the new production deployment to say Published. If a build setting is requested: base directory blank, build command npm run build, publish directory public, functions directory netlify/functions. The included netlify.toml already specifies these paths. Old root-level index.html files are not used when public is the publish directory.
5. In Safari on iPad, open the same HTTPS URL with ?v=5 (or &v=5 if it already has a query). Reload once more if needed. Header must show V5.0. Existing camera settings and custom template library are retained if the same browser/site origin is used and storage was not cleared.

SET UP AUTOMATIC QR (once only)
1. In Netlify > Project configuration > Environment variables, check that LITTLE_PROOF_UPLOAD_PIN exists. If not, create it with a strong private passphrase at least 12 characters long, available to the Functions runtime and production deployment. Redeploy after changing it. Never commit the value to GitHub or share it with guests.
2. On iPad, Little Proof > Settings > Guest QR sharing. Leave Hosted Little Proof URL blank if using the hosted site; enter the SAME passphrase. Enable Automatically create QR after guests apply their edits. Tap Test sharing connection, then Save settings & return.
3. Guest chooses a layout, then Continue & share online (permission to upload), or Continue without online sharing. Take photos, edit the result, tap Apply changes. The QR automatically appears after the final files upload; no separate QR button required. Retry is available on errors. If sharing is disabled or not configured, local photos still work.
4. Scan QR using another phone. The download page has the final 4x6 print, a single strip if applicable, and GIF. The QR is NOT included in any printed image. If an upload exceeds the size limit, the online JPEG may be recompressed while preserving its pixel dimensions; local print files remain unchanged. The booth needs internet to upload. The guest can use mobile data. The link is unlisted: anyone who has it can download until 24 hours from upload. Server denies access after expiry, and scheduled hourly cleanup removes expired data when the scheduled function succeeds. Downloaded copies cannot be revoked. Protect operator access. Hosting/storage/compute costs and limits may apply.

QUICK DEMO / STATIC-ONLY
Open public/index.html in Chrome/Edge on a computer. Settings > Camera source > Demo > Save settings & return. Start a session. This works without installing anything. For an existing manual Netlify website without Git integration, drag the public folder into Deploys. This will NOT deploy the online QR backend. Use the complete GitHub deployment above for QR. Do not overwrite an existing Git-linked site's deployment with a manual static-only drop if you want QR.

GUEST FLOW
1. Pick Signature (your original four-photo strip), classic layout, or Fisheye / One, Three, Four. Fisheye layouts default to Booth bubble. Select Continue.
2. Live camera shows the lens mode; pick Standard, Soft fisheye, Strong fisheye or Booth fisheye. Select countdown in Settings. Take photos.
3. The post-capture editor opens. Change template color (Ivory, Classic white, Black, Soft rose, Soft sage, Warm beige), photo filter (Natural, B&W, Retro film, Bright), lens style, and bubble framing slider. Original camera frames are retained during editing so changing or resetting a filter does not permanently alter them. Color changes apply to the frame, photo filter applies to pictures. The preview updates before saving. Use Reset edits to restore initial choices. Apply changes finishes the session and uploads only the final version if guest consent was given.
4. Print, download 4x6, individual strip if applicable, GIF, or start a new session. GIF loops captured poses; one-photo GIF is a still frame, not continuous video. Gallery is temporary memory in the open page.

FISHEYE / BUBBLE
One: one large circle on 4x6. Three: three circles on 2x6 strip, duplicated on 4x6. Four: 2x2 circles on 4x6. All three can use all lens modes. Booth mode remaps more of the full rectangular feed, bends the scene using a nonlinear radial mapping, applies mild edge shading and draws a simulated silver optical rim. Soft/Strong do not draw the silver rim. Standard is ordinary perspective with circle cropping for these layouts. This is software, not an actual ultra-wide or 360-degree lens. The reference photos show room/ceiling/body details that your camera must capture first. Stand farther from the camera, mount it slightly above eye level, leave room around your group, and use the widest available optical view. The 0% crop setting retains the widest supported framing; higher crop values zoom in. A close-up cannot be made into a real wide-angle room shot by software.

CUSTOM TEMPLATES
Settings > Custom photo templates > New blank template / Four-photo strip preset. Upload PNG/JPG/WebP from Canva. Design at 600x1800 px for one 2x6 strip or 1200x1800 px for 4x6. Use Background for photos on top of art, Overlay for photos behind actual transparent openings. Drag/resize photo boxes or enter positions, assign shot numbers 1-8, save. Saved templates appear in layout selection. During the result editor, custom paper color affects only transparent areas or exposed paper; artwork baked into PNG/JPEG is not automatically recolored. Keep originals backed up. Library is stored in browser IndexedDB, not the server.

OSMO POCKET 3 / IPAD
Connect USB-C data cable, select Webcam mode if prompted, and use the HTTPS site in Safari. Settings > Camera & devices > Detect cameras > tap an individual camera to preview > Use this camera > Save settings & return. Briefly cover the Osmo lens to identify it. Physical support and webcam resolution vary. Use a suitable powered USB-C hub for long events if needed.

PRINTING
All prints are nominal 4x6 JPEG (1200x1800 px). Individual strips are 600x1800 px. Canon SELPHY CP1500: connect printer and iPad to the same Wi-Fi. Print photo opens image share menu if supported, or Download 4x6 and print from Photos/SELPHY Photo Layout. Select actual printer before paper size. SELPHY postcard media is around 100x148 mm; test scaling/margins. Two strips can be cut down the middle. Paper sizes are controlled by printer/driver; no automatic silent printing. Epson L3210: use the optional laptop bridge or another compatible print server. Install Python 3.11/3.12 and Epson driver, plug Pocket 3 and printer into laptop, run START-WINDOWS.bat. Keep terminal open and open its full local URL on iPad (same trusted Wi-Fi). If wrong camera: Ctrl+C, then py -3 bridge.py --camera 1. Save to laptop writes a JPEG to print_jobs; manually print from Epson driver. Do not expose local bridge on public internet. For QR from bridge, configure deployed HTTPS URL and passphrase.

TEST STATUS
See TEST-NOTES.txt. This is a software simulation, not a guarantee of matching the reference lens or physical hardware. Test with your own iPad, Osmo, printer, and deployed backend before paid events.
