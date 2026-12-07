# Angela Wang — Portfolio

A static portfolio site: plain HTML, CSS and JavaScript. No build step, nothing to install.

## Open it

Double-click **`index.html`**. It opens in your default browser.

(Fonts load from Google Fonts when you're online. Offline, the site uses system fonts and still works.)

## Edit the content

**All text is in `content.js`.** You don't need to touch any other file to change the words.

1. Open `content.js` in a text editor (VS Code, TextEdit in plain-text mode, etc.).
2. Replace the placeholder text (`"Your bio here…"`, `"Project title"`, …). Keep the quotes.
3. Save, then refresh the browser.

Notes:

- **Links:** paste full URLs (`"https://github.com/…"`). Any link left as `""` is hidden.
- **Adding or removing items:** copy or delete a whole `{ … },` block in a list (projects, skills, jobs, socials). Each item ends with a comma.
- **Images:** put files in the `images/` folder and reference them, e.g. `image: "images/project-1.jpg"`. Fill in `imageAlt` with a short description of the image for screen-reader users. With no image set, a styled placeholder appears.
- **Portrait:** set `about.photo` to e.g. `"images/angela.jpg"`.
- **Resume:** drop a PDF in the folder (e.g. `files/resume.pdf`) and put that path in the Resume social link.
- **If the page goes blank** after an edit, you probably have a missing comma or quote in `content.js`. The page shows a message when that file fails to load.

## 3D "How it works" walkthrough

The **How it works** section shows an interactive 3D model of the Candy Color Sorter next to a 6-step list. Clicking a step (or using Prev/Next or the arrow keys) moves the camera and highlights the parts involved in that step. **Overview** shows the whole machine slowly turning, and the **Explode** slider pulls the layers apart.

- **Edit the step text:** in `content.js`, under `howItWorks` → `steps`. Each step has a `step` number, a `title` and a `text`. The `step` number links it to its camera angle and highlighted parts, so keep the numbers 1–6.
- **Other text** (the intro, button labels, thumbnail captions) is in the same `howItWorks` block.
- **Camera angles and highlighted parts** for each step are in `models/candy-sorter-groups.js` (the same data as `models/groups.json`): `camera`, `highlight`, `context`, `ghost` and `hide`. If you change `groups.json`, copy the change into `candy-sorter-groups.js` too, because that is the file the page loads.
- **How it loads:** the model is loaded from `models/candy-sorter-model.js` (the GLB stored as base64), so it works when you open `index.html` by double-click. three.js loads from the jsDelivr CDN, so the 3D view **needs an internet connection**. If you're offline, or WebGL isn't available, the section shows the photo of the real sorter instead, and the step list still works.
- **The M&M:** a blue M&M follows the real path through the machine (poured on the top disk → hole → drop tube → under the color sensor → chute → blue bin), and the disks and chute turn with it. **Play all** runs the whole cycle. The path numbers (angles, heights, rotations) are in the `candy` block at the end of `models/candy-sorter-groups.js`.
- The code is in `walkthrough.js`. Fade and glow strengths and the animation speed are set near the top of that file.

## Change colors and fonts

At the top of **`styles.css`**:

```css
--accent-light-mode: #4f46e5;   /* accent in light mode */
--accent-dark-mode:  #a5b4fc;   /* accent in dark mode (keep it lighter) */
--font-display: "Fraunces", …;  /* headings */
--font-body: "Inter", …;        /* body text */
```

If you switch to different Google Fonts, also update the `<link href="https://fonts.googleapis.com/…">` line in `index.html`. Check that a new accent color still has enough contrast against the background (for example with https://webaim.org/resources/contrastchecker/).

## Files

| File          | Purpose                                         |
|---------------|-------------------------------------------------|
| `index.html`  | Page skeleton                                   |
| `content.js`  | **All text and links. Edit this.**              |
| `styles.css`  | Design. Colors and fonts are at the top.        |
| `main.js`     | Renders the content and runs the interactions   |
| `walkthrough.js` | 3D "How it works" viewer and step list       |
| `models/`     | Candy sorter 3D model and step data             |
| `images/`     | Your images go here                             |

## Publishing (optional)

The folder is a static site, so it can be hosted for free on GitHub Pages, Netlify (drag and drop the folder) or Cloudflare Pages.


## SO-101 follower arm explorer (second project)

Open `index.html#so101` to explore the SO-101. Like the Candy Sorter viewer, it works from `file://`: the compressed GLB is embedded in a classic script, and three.js 0.160 plus its meshopt decoder are imported from jsDelivr. An internet connection is needed for those libraries; if they or WebGL are unavailable, the real-build photo and interactive text parts guide remain available.

- **Assemble / Explode**: smoothly separates every modeled printable component and all six servos. The range slider offers intermediate positions.
- **Select parts** by clicking the mesh or using the keyboard-accessible parts buttons. Hover previews a group; selection shows function and reference specs. Arrow keys orbit a focused canvas; +/− zoom.
- **Motion demo**: small illustrative joint rotations, not a robot connection or a collision/physics simulation. Disabled when reduced motion is preferred. Exploding or resetting stops it.
- **Reset view** restores the assembled view, camera and part selection while keeping the current pose. **Reset pose** in the Pose controls returns all joints to the official URDF zero pose.
- Light/dark themes follow the existing site toggle. The viewer pauses offscreen and skips drawing unchanged frames.

Edit `content.js → robotArm` for descriptions, part cards, reference links and photo captions. The second `projects.items` entry controls the project summary. Photos live at `images/so101-photo.jpg` and `images/so101-detail.jpg`; clicking a build photo opens the full image. Viewer logic and styling are isolated in `so101.js` and `so101.css`.

Model assets: `models/so101-model.js` contains the base64 web GLB; `models/so101-web.glb` is its standalone copy (about 569 KiB), and `models/so101-manifest.json` records mesh/joint mappings. Official URDF transforms are retained; the display is recolored to match the orange build. See `models/SO101-SOURCES.md` and `models/SO101-LICENSE.txt` for source attribution and modifications.

Limitations: the fixed jaw is integral to the wrist-roll print. The PCB, cables, screws and clamps are not modeled. Display pose uses the official URDF's new-calibration zero rather than the photographed pose. Manufacturer torque is a stall reference, not arm payload; precise servo submodel and filament in the real build are not yet independently confirmed. Angela confirmed a Waveshare bus servo driver board; the exact controller model/revision is not specified. Controller specs are labeled for the LeRobot reference board, Bus Servo Adapter (A), with the official product URL in the site references.


### Direct joint posing

Drag a moving printed link or servo with a mouse or one finger to rotate its associated joint. A colored ring marks the active joint’s actual URDF pivot/axis, and the readout displays its angle. The drag is an angular scrub projected onto the screen: it rotates one joint, not inverse kinematics that keeps the tool under the pointer. A gesture starting on empty background remains camera orbit; pinch gestures starting on the background zoom. Joint dragging uses pointer capture and never simultaneously drives OrbitControls.

Open **Pose sliders / Pose controls** for all six independently labeled joint sliders, **Reset pose**, and **Fit view**. Native sliders support arrow keys and Home/End. With the canvas focused: **1–6** selects a joint; arrow keys change it by 2° (Shift: 0.5°); **Esc** returns arrows to camera orbit; **R** resets pose; **+ / −** zoom. Reset view/Fit view frame the current pose without changing joint angles.

`models/so101-joints.js` embeds the six real local URDF axes and lower/upper angular limits (radians) from `so101_new_calib.urdf`, so no HTTP fetch is needed under file://. UI angles are in degrees relative to the official new-calibration zero. The gripper uses the URDF’s revolute-joint angle, not LeRobot’s normalized 0–100 gripper command. These are model limits, not an independently verified safe workspace. There is no collision, contact, force or physical-robot control.

Pose editing is disabled while exploded or reassembling; the existing pose is retained and returns fully editable when assembled. The six-second illustrative motion demo starts from the saved pose and returns to it. Moving a slider, dragging a joint, resetting, or exploding cancels the demo immediately so it cannot overwrite user input. Reduced-motion preference disables the demo and makes assembly controls instantaneous.

The **Why I built it** copy lives in `content.js → robotArm.applications`. It describes the original goal of clearing a 3D printer’s print bed between jobs and the current exploration of moving trays/plates in biology labs. Neither is described as a deployed or validated result.

### Replacing the cover photo later — one-file hook

Replace **`images/so101-photo.jpg`** with Angela’s new cover photo, retaining that filename. That one file supplies the second project card’s opening/cover image, the build-overview photo and the viewer’s fallback photo; no JavaScript change is required. `content.js → projects.items[1].image` and `robotArm.photo` already both point to it. Hard-refresh after replacement if a browser caches the old photo. `images/so101-detail.jpg` remains the separate detail image. The 3D opening view remains the CAD model; changing the cover photo does not change its geometry or pose.
