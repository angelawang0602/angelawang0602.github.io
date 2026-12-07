# SO-101 model attribution and reference sources

Original mechanical design and CAD assets: TheRobotStudio / SO-ARM100, SO-101 follower.
https://github.com/TheRobotStudio/SO-ARM100
License: Apache-2.0 (see SO101-LICENSE.txt).

Derived portfolio model modifications: URDF hierarchy converted to glTF; Z-up to Y-up; dense meshes decimated; meshopt compression and vertex quantization; display recolored orange/graphite to match Angela's build. Rest assembly transforms retained from the official new-calibration follower URDF. Exploded offsets and small illustrative joint motions are added by the website, not original CAD placements or a hardware controller.

## Geometry
- https://github.com/TheRobotStudio/SO-ARM100/tree/main/STL/SO101/Individual
- https://github.com/TheRobotStudio/SO-ARM100/blob/main/STL/SO101/Follower/Ender_Follower_SO101.stl
- https://github.com/TheRobotStudio/SO-ARM100/blob/main/Simulation/SO101/so101_new_calib.urdf
- https://github.com/TheRobotStudio/SO-ARM100/tree/main/Simulation/SO101/assets

All six actual STS3215 servo meshes are included. Static jaw is integral to the follower wrist-roll body. The model includes a controller mounting plate, not a controller PCB; wires and fasteners are omitted. so101-manifest.json maps source mesh filenames and joints.

## Specs
- https://www.feetech.cn/en/525603 — ST-3215-C018 manufacturer reference: 12 V, 30 kg.cm stall torque at 12 V, 12-bit magnetic encoder / 4096 positions, TTL half-duplex serial bus. Stall torque is NOT continuous torque or payload.
- https://huggingface.co/docs/lerobot/so101 — six follower servos, 1/345 gearing, five arm joint names plus gripper, USB servo-bus controller setup.
- https://github.com/TheRobotStudio/SO-ARM100/blob/main/README.md — official PLA+ print recommendation, optional 12 V follower configuration and controller BOM.

Angela confirmed her follower uses 12 V Feetech servos. She also confirmed her controller is a Waveshare bus servo driver board. Her precise motor submodel, actual filament and exact controller model/revision have not been independently confirmed. C018 figures are labeled reference specs, and PLA+ is official print guidance rather than a claim about her filament.

Build photographs supplied by Angela Wang.

## Confirmed Waveshare controller; reference model

Angela identified her controller brand/type as a Waveshare servo motor control board (bus servo driver board). The portfolio describes it as the Waveshare serial bus servo driver board used in the LeRobot SO-101 kit. The corresponding reference product is Waveshare **Bus Servo Adapter (A)** — the Serial Bus Servo Driver Board, not the ESP32 Bus Servo Driver HAT. Her exact model/revision is not supplied, so the card explicitly labels these as reference-product specifications rather than independently identifying her board.

Official product/specification source: https://www.waveshare.com/product/bus-servo-adapter-a.htm
- USB Type-C or UART host control, selected by jumpers.
- Supports ST/SC-series serial bus servos.
- Listed input: DC 9–12.6 V for ST-series servos; supply voltage must match the connected servos. This is the board reference rating, not advice to change the arm's power supply.

LeRobot context: https://huggingface.co/docs/lerobot/so101 — the SO-101 guide names Waveshare and specifies both jumpers in B (USB) for that controller. The official SO-101 BOM linked by that guide lists the Waveshare serial bus servo driver board: https://github.com/TheRobotStudio/SO-ARM100/blob/main/README.md

Only the mounting plate is modeled; no electronic PCB geometry has been added.


## Interactive joint posing

`so101-joints.js` is generated from the `joints` entries in `so101-manifest.json`, originally parsed from the official new-calibration follower URDF above. All six axes are local [0, 0, 1]. Rotations are applied after each original joint-frame quaternion, about that frame’s actual axis and pivot, and clamped to its source lower/upper bounds. These values are visual model constraints, not measured safe hardware limits. The gripper follows the URDF revolute angle rather than LeRobot's normalized gripper control.

Explode offsets are transformed back into each current parent frame, keeping separation directions stable after a pose change. Pose manipulation is paused while exploded. The motion demo perturbs a saved pose and restores it; direct input cancels the demo. No inverse kinematics, collisions, contact simulation or hardware connection is implemented.
