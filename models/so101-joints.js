/* Joint axes and limits from official so101_new_calib.urdf, Apache-2.0. Radians, local joint frame. */
window.SO101_JOINTS = [
  {
    "name": "shoulder_pan",
    "node": "shoulder_pan",
    "axis": [
      0.0,
      0.0,
      1.0
    ],
    "min": -1.91986,
    "max": 1.91986,
    "part": "shoulder"
  },
  {
    "name": "shoulder_lift",
    "node": "shoulder_lift_upper_arm",
    "axis": [
      0.0,
      0.0,
      1.0
    ],
    "min": -1.74533,
    "max": 1.74533,
    "part": "upper"
  },
  {
    "name": "elbow_flex",
    "node": "elbow_forearm",
    "axis": [
      0.0,
      0.0,
      1.0
    ],
    "min": -1.69,
    "max": 1.69,
    "part": "forearm"
  },
  {
    "name": "wrist_flex",
    "node": "wrist_flex",
    "axis": [
      0.0,
      0.0,
      1.0
    ],
    "min": -1.65806,
    "max": 1.65806,
    "part": "wrist"
  },
  {
    "name": "wrist_roll",
    "node": "wrist_roll_static_jaw",
    "axis": [
      0.0,
      0.0,
      1.0
    ],
    "min": -2.74385,
    "max": 2.84121,
    "part": "roll"
  },
  {
    "name": "gripper",
    "node": "gripper_moving_jaw",
    "axis": [
      0.0,
      0.0,
      1.0
    ],
    "min": -0.174533,
    "max": 1.74533,
    "part": "jaw"
  }
];
