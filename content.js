/* ==========================================================================
   content.js — ALL of the website's text lives here.
   --------------------------------------------------------------------------
   Edit the values below, save, and refresh index.html in your browser.

   Tips
   - Keep the quotes around text: "like this".
   - Every item in a list [ ... ] is separated by a comma.
   - To hide a link, set it to "" (an empty string). It won't be shown.
   - To remove a project / job / skill group, delete its whole { ... } block.
   - Project images: put a file in the  images/  folder and set
       image: "images/my-project.jpg"
     Leave image as "" to show a styled placeholder instead.
   ========================================================================== */

window.SITE_CONTENT = {
  /* ---------- Basics (used in the browser tab, nav and footer) ---------- */
  site: {
    name: "Angela Wang",
    title: "Angela Wang — Portfolio",            // text shown in the browser tab
    description: "Your one-sentence site description here (used by search engines).",
    logoText: "AW",                               // short initials shown in the nav
  },

  /* ---------- Navigation labels (order matches the page) ---------- */
  nav: [
    { label: "Projects",   target: "projects" },
    { label: "How it works", target: "how-it-works" },
    { label: "Skills",     target: "skills" },
    { label: "Experience", target: "experience" },
    { label: "Contact",    target: "contact" },
    { label: "Resume",     href: "assets/Angela-Wang-Resume.pdf" },
  ],

  /* ---------- Hero (top of the page) ---------- */
  hero: {
    eyebrow: "Hi, I'm",
    name: "Angela Wang",
    tagline: "Your tagline here — e.g. your role and what you love to build.",
    primaryCta:   { label: "View my work", href: "#projects" },
    secondaryCta: { label: "See my resume", href: "assets/Angela-Wang-Resume.pdf", newTab: true },
  },

  /* ---------- About ---------- */
  about: {
    heading: "About",
    // Each string becomes its own paragraph.
    paragraphs: [
      "Your bio here. Write a few sentences about who you are, what you do, and what you care about.",
      "Second paragraph placeholder — your background, interests, or what you're currently focused on.",
    ],
    // Optional quick facts shown beside the bio. Delete any you don't want.
    facts: [
      { label: "Based in",     value: "Your location" },
      { label: "Focus",        value: "Your area of focus" },
      { label: "Currently",    value: "What you're doing now" },
    ],
    // Optional portrait: e.g. "images/angela.jpg". Leave "" for a placeholder.
    photo: "",
    photoAlt: "Portrait of Angela Wang",
  },

  /* ---------- Projects ---------- */
  projects: {
    heading: "Projects",
    intro: "Short intro to your projects here (optional).",
    items: [
      {
        title: "Candy Color Sorter",
        description: "A machine that sorts M&Ms by color. A spinning hole disk separates the candies one at a time, a second stepper-driven disk carries each one under a TCS3200 color sensor, and a third stepper aims a chute at one of six color bins. I designed it in Onshape and control it with an Arduino.",
        tags: ["Mechanical design", "Onshape CAD", "Arduino", "Stepper motors", "Color sensing"],
        image: "images/candy-sorter-photo.jpg",
        imageAlt: "The finished Candy Color Sorter: a purple cylindrical machine with colored bins",
        links: { live: "", code: "" },  // paste URLs; empty = hidden
        // Optional button that jumps to a section on this page.
        // Remove this line to hide the button.
        walkthrough: { label: "See how it works", target: "how-it-works" },
      },
      {
        title: "SO-101 Robotic Arm (Follower)",
        // Edit this short project description as your build develops.
        description: "My SO-101 follower arm pairs a 3D-printed structure with six 12 V Feetech servos. I originally wanted it to clear a 3D printer’s bed between jobs; now we’re also exploring moving trays or plates in biology labs. These are goals and explorations, not deployed workflows.",
        tags: ["Robotics", "3D printing", "Serial-bus servos", "LeRobot"],
        image: "images/so101-photo.jpg",
        imageAlt: "Angela’s orange SO-101 follower arm mounted to her workbench",
        links: { live: "", code: "" },
        walkthrough: { label: "Explore the arm in 3D", target: "so101" },
      },
      {
        title: "Project title",
        description: "Project description placeholder — what it is, the problem it solves, and your role.",
        tags: ["Tag one", "Tag two", "Tag three"],
        image: "",
        imageAlt: "Screenshot of Project title",
        links: { live: "", code: "" },
      },
    ],
    linkLabels: { live: "Live site", code: "Source code" },
  },

  /* ---------- How it works (3D walkthrough of the Candy Color Sorter) ----------
     The text below is shown next to the 3D model. Each step's camera angle and
     which parts light up come from models/candy-sorter-groups.js (matched by
     "step" number), so you can rewrite titles and text here freely.          */
  howItWorks: {
    heading: "How it works",
    intro: "Step through the Candy Color Sorter one stage at a time. Drag to rotate the model, scroll or pinch to zoom, and use the Explode slider to pull the layers apart.",
    overview: {
      title: "Overview",
      text: "The whole machine: a hopper and hole disk on top, a sensing disk in the middle, and six color bins at the bottom.",
    },
    steps: [
      {
        step: 1,
        title: "Pour in the M&Ms",
        text: "M&Ms are poured onto a top disk with M&M-sized holes around its edge.",
      },
      {
        step: 2,
        title: "Spin the top disk",
        text: "A stepper motor spins the disk periodically so single M&Ms drop into the holes.",
      },
      {
        step: 3,
        title: "Drop down the tube",
        text: "A solid disk underneath holds them until they reach a tube and fall down to a second hole disk.",
      },
      {
        step: 4,
        title: "Line up under the sensor",
        text: "The second disk, driven by its own stepper, indexes each M&M under an overhead color sensor (TCS3200).",
      },
      {
        step: 5,
        title: "Read the color, aim the chute",
        text: "Once the color is read, a third stepper turns the chute toward one of six color bins.",
      },
      {
        step: 6,
        title: "Drop into the right bin",
        text: "The second disk advances the M&M into the chute and it drops into the right bin; then the cycle repeats.",
      },
    ],
    // Small thumbnails beside the viewer (click to enlarge). Delete a { ... } block to remove one.
    images: [
      {
        src: "images/candy-sorter-photo.jpg",
        alt: "The finished Candy Color Sorter: a purple cylindrical machine with colored bins",
        caption: "The real build",
      },
      {
        src: "images/candy-sorter-cross-section.jpg",
        alt: "Labeled cross-section of the Candy Color Sorter: funnel and top hole disk, drop tube, secondary hole disk, color sensor, chute, color bins and stepper motor",
        caption: "CAD cross-section",
      },
    ],
    labels: {
      viewer: "Interactive 3D model of the Candy Color Sorter",
      hint: "Drag to rotate · Scroll or pinch to zoom",
      keyboardHint: "Use the left and right arrow keys to move between steps.",
      loading: "Loading 3D model…",
      fallback: "The 3D model couldn't load here (it needs WebGL and an internet connection), so here's a photo of the real sorter instead.",
      stepCounter: "Step {n} of {total}",   // {n} and {total} are filled in automatically
      stepsList: "Walkthrough steps",
      previous: "Previous",
      next: "Next",
      explode: "Explode",
      play: "Play all",
      stop: "Stop",
      enlarge: "Enlarge image",
      close: "Close",
    },
  },

  /* ---------- SO-101 interactive project (edit copy here) ---------- */
  robotArm: {
  "eyebrow": "PROJECT 02 / ROBOTICS",
  "heading": "SO-101, inside out.",
  "intro": "One arm. Six actuators. Explore the open-source follower arm on my workbench — from its printed base to the jaws at its fingertips.",
  "photo": "images/so101-photo.jpg",
  "photoAlt": "Angela’s orange SO-101 follower robotic arm at her workbench",
  "detailPhoto": "images/so101-detail.jpg",
  "detailAlt": "Close-up of the orange follower arm’s gripper, servos and wiring",
  "pose": {
  "title": "Pose controls",
  "open": "Pose sliders",
  "reset": "Reset pose",
  "hint": "Drag a link or servo to rotate its joint. Drag empty space to orbit. Sliders also support arrow keys, Home and End.",
  "paused": "Pose editing is paused while exploded. Assemble the arm to edit your saved pose.",
  "limits": "Angles are relative to the official URDF zero pose; ranges are URDF joint limits, not measured hardware limits. No collision checking.",
  "keyboard": "Canvas: 1–6 select a joint; arrows adjust it (Shift for fine steps); Esc returns to camera orbit; R resets pose.",
  "readout": "Joint angle",
  "dragging": "DRAGGING JOINT",
  "fit": "Fit view",
  "joints": {
    "shoulder_pan": "Shoulder pan",
    "shoulder_lift": "Shoulder lift",
    "elbow_flex": "Elbow flex",
    "wrist_flex": "Wrist flex",
    "wrist_roll": "Wrist roll",
    "gripper": "Gripper"
  }
},
  "applications": {
  "eyebrow": "WHY I BUILT IT",
  "heading": "From the print bed to the lab.",
  "items": [
    {
      "label": "THE ORIGINAL GOAL",
      "title": "Let the next print begin.",
      "text": "I wanted the arm to tend a 3D printer’s print bed: remove a finished print so the printer could start the next job without someone there to clear it. That is the goal I started with, rather than a workflow I’ve already deployed."
    },
    {
      "label": "WHAT WE’RE EXPLORING NOW",
      "title": "A helping hand in biology labs.",
      "text": "We’re now also exploring whether the arm could pick up and move trays or plates in biology labs. It’s a possible new application we’re investigating, not a validated lab deployment."
    }
  ]
},
  "overview": {
    "title": "A small arm, a complete mechanism.",
    "description": "Five arm joints position and orient the tool; a sixth actuator opens and closes the gripper. Pull the build apart, then select a component to see the role it plays.",
    "specs": [
      [
        "Actuation",
        "6 Feetech bus servos"
      ],
      [
        "Architecture",
        "5 arm joints + gripper"
      ],
      [
        "My build",
        "12 V follower version"
      ],
      [
        "Structure",
        "3D-printed parts"
      ]
    ],
    "note": "Official CAD geometry, recolored to match my build. Wires, fasteners and the controller PCB are not shown."
  },
  "labels": {
    "assemble": "Assemble",
    "explode": "Explode",
    "slider": "Assembly separation",
    "motion": "Motion demo",
    "stop": "Stop demo",
    "motionNote": "Illustrative joint motion only — this page does not control the real arm.",
    "reset": "Reset view",
    "loading": "Preparing the arm…",
    "hint": "Drag a link to pose · Drag background to orbit · Pinch to zoom",
    "pick": "Drag a link to rotate its joint. Use Pose controls for sliders and keyboard alternatives.",
    "all": "Whole arm",
    "parts": "Explore the parts",
    "fallback": "The 3D view needs WebGL and an internet connection for its viewer library. Here is my real build instead — the parts guide still works below.",
    "reduced": "Reduced motion is on. Pose and assembly controls update instantly; the motion demo is disabled.",
    "references": "Design & reference specifications",
    "photoLabel": "ON MY WORKBENCH",
    "detailLabel": "THE END EFFECTOR"
  },
  "parts": [
    {
      "id": "base",
      "number": "01",
      "title": "Base & motor cradle",
      "label": "Base",
      "role": "The foundation",
      "description": "Anchors the arm to the work surface and holds the first servo in its printed cradle. This stationary structure carries the loads from every joint above it.",
      "specs": [
        [
          "CAD parts",
          "Base + base motor holder"
        ],
        [
          "Motion",
          "Stationary"
        ],
        [
          "Print guidance",
          "PLA+ recommended¹"
        ]
      ],
      "note": "The open-source design specifies the structure; the actual clamping hardware is omitted from this view."
    },
    {
      "id": "shoulder",
      "number": "02",
      "title": "Shoulder pan",
      "label": "Shoulder pan",
      "role": "Point the arm",
      "description": "The rotating shoulder couples to the base servo and sweeps the arm around its vertical axis. Its motor holder also supports the next servo in the chain.",
      "specs": [
        [
          "Joint",
          "J1 · shoulder_pan"
        ],
        [
          "Action",
          "Rotate around the base"
        ],
        [
          "CAD part",
          "Rotation pitch + holder"
        ]
      ]
    },
    {
      "id": "upper",
      "number": "03",
      "title": "Upper arm / shoulder lift",
      "label": "Upper arm",
      "role": "Raise and reach",
      "description": "The shoulder-lift joint raises the upper arm. The printed link spans from the shoulder to the elbow and holds the elbow servo at its far end.",
      "specs": [
        [
          "Joint",
          "J2 · shoulder_lift"
        ],
        [
          "Action",
          "Lift the upper arm"
        ],
        [
          "CAD part",
          "Upper_arm_SO101"
        ]
      ]
    },
    {
      "id": "forearm",
      "number": "04",
      "title": "Forearm / elbow flex",
      "label": "Forearm",
      "role": "Fold the reach",
      "description": "The elbow bends the forearm relative to the upper arm. This link carries the wrist assembly, allowing the tool to reach inward or outward without moving the base.",
      "specs": [
        [
          "Joint",
          "J3 · elbow_flex"
        ],
        [
          "Action",
          "Bend at the elbow"
        ],
        [
          "CAD part",
          "Under_arm_SO101"
        ]
      ]
    },
    {
      "id": "wrist",
      "number": "05",
      "title": "Wrist flex",
      "label": "Wrist flex",
      "role": "Tilt the tool",
      "description": "The wrist-flex bracket tilts the end effector relative to the forearm. It also cradles the wrist-roll servo, creating two compact, consecutive wrist axes.",
      "specs": [
        [
          "Joint",
          "J4 · wrist_flex"
        ],
        [
          "Action",
          "Pitch the end effector"
        ],
        [
          "CAD part",
          "Wrist_Roll_Pitch_SO101"
        ]
      ]
    },
    {
      "id": "roll",
      "number": "06",
      "title": "Wrist roll & fixed jaw",
      "label": "Wrist roll",
      "role": "Orient the grasp",
      "description": "Rotates the gripper around the tool axis. The follower wrist-roll body includes the fixed jaw and houses the gripper servo, so the fixed jaw is part of this single printed component.",
      "specs": [
        [
          "Joint",
          "J5 · wrist_roll"
        ],
        [
          "Action",
          "Roll the gripper"
        ],
        [
          "CAD part",
          "Wrist_Roll_Follower_SO101"
        ]
      ]
    },
    {
      "id": "jaw",
      "number": "07",
      "title": "Moving gripper jaw",
      "label": "Moving jaw",
      "role": "Make the grasp",
      "description": "The sixth servo pivots the moving jaw toward the fixed jaw to hold an object, then opens it to release. The gripping action is separate from the five arm-positioning joints.",
      "specs": [
        [
          "Joint",
          "J6 · gripper"
        ],
        [
          "Action",
          "Open and close"
        ],
        [
          "CAD part",
          "Moving_Jaw_SO101"
        ]
      ]
    },
    {
      "id": "servos",
      "number": "08",
      "title": "Feetech STS3215 servos",
      "label": "Servos ×6",
      "role": "Power, control & feedback",
      "description": "Six daisy-chained serial-bus servos drive the mechanism. My follower uses the 12 V version. The figures below are manufacturer reference specifications for the ST-3215-C018, not measurements of my assembled arm.",
      "specs": [
        [
          "Voltage reference",
          "12 V²"
        ],
        [
          "Stall torque",
          "30 kg·cm at 12 V²"
        ],
        [
          "Gear ratio",
          "1:345³"
        ],
        [
          "Position sensing",
          "12-bit magnetic · 4096 steps²"
        ],
        [
          "Communication",
          "TTL serial bus · half duplex²"
        ]
      ],
      "note": "Stall torque is a short-duration motor limit, not continuous torque or the arm’s payload rating. Exact motor submodel has not been confirmed from its label."
    },
    {
      "id": "mount",
      "number": "09",
      "title": "Waveshare controller & mount",
      "label": "Controller mount",
      "role": "Connect the system",
      "description": "My build uses a Waveshare bus servo driver board to link the computer with the servo chain. The printed plate secures it at the base. The reference below is the Waveshare serial bus servo driver board used in the LeRobot SO-101 kit (Bus Servo Adapter (A)).",
      "specs": [
        [
          "Host interfaces",
          "USB Type-C / UART⁴"
        ],
        [
          "Servo support",
          "ST / SC serial bus⁴"
        ],
        [
          "Board input reference",
          "DC 9–12.6 V (ST series)⁴"
        ],
        [
          "Shown in 3D",
          "Mounting plate only"
        ]
      ],
      "note": "My exact board model/revision is not specified; these are the LeRobot reference board’s specifications. Supply voltage must match the connected servos. The controller PCB is not modeled."
    }
  ],
  "sources": [
    {
      "label": "⁴ Waveshare serial bus servo driver board — reference specifications",
      "url": "https://www.waveshare.com/product/bus-servo-adapter-a.htm"
    },
    {
      "label": "¹ Official design, STL files & print guidance",
      "url": "https://github.com/TheRobotStudio/SO-ARM100"
    },
    {
      "label": "² Feetech 12 V C018 reference specifications",
      "url": "https://www.feetech.cn/en/525603"
    },
    {
      "label": "³ LeRobot SO-101 assembly & motor guide",
      "url": "https://huggingface.co/docs/lerobot/so101"
    },
    {
      "label": "Assembly transforms & servo CAD meshes",
      "url": "https://github.com/TheRobotStudio/SO-ARM100/blob/main/Simulation/SO101/so101_new_calib.urdf"
    }
  ],
  "credit": "SO-101 mechanical design by TheRobotStudio, used in the Hugging Face LeRobot ecosystem. Official assets licensed under Apache-2.0. Interactive presentation and build photos for Angela’s portfolio.",
  "license": "models/SO101-LICENSE.txt"
},

  /* ---------- Skills ---------- */
  skills: {
    heading: "Skills",
    groups: [
      { name: "Skill category", items: ["Skill", "Skill", "Skill", "Skill"] },
      { name: "Skill category", items: ["Skill", "Skill", "Skill"] },
      { name: "Skill category", items: ["Skill", "Skill", "Skill", "Skill", "Skill"] },
    ],
  },

  /* ---------- Experience (timeline, newest first) ---------- */
  experience: {
    heading: "Experience",
    items: [
      {
        role: "Job title",
        org: "Company / organization",
        dates: "Start – End",
        location: "Location",
        points: [
          "What you did or achieved — placeholder bullet.",
          "Another responsibility or result — placeholder bullet.",
        ],
      },
      {
        role: "Job title",
        org: "Company / organization",
        dates: "Start – End",
        location: "Location",
        points: [
          "What you did or achieved — placeholder bullet.",
        ],
      },
    ],
  },

  /* ---------- Contact ---------- */
  contact: {
    heading: "Contact",
    text: "Feel free to reach out about internships, projects, or engineering opportunities.",
    email: "Angela31@bu.edu",
    emailLabel: "Email me",
    // Paste full URLs. Empty ones are hidden automatically.
    socials: [
      { label: "253-304-0000", url: "tel:+12533040000" },
      { label: "LinkedIn",  url: "https://www.linkedin.com/in/angela-wang-776bab241/" },
      { label: "Resume",    url: "assets/Angela-Wang-Resume.pdf" },
    ],
  },

  /* ---------- Footer ---------- */
  footer: {
    text: "Angela Wang",                 // the © year is added automatically
  },
};
