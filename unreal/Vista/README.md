# Vista (Unreal Engine 5.8)

Open `Vista.uproject`. Only one Unreal Editor should run at a time on this PC. The project starts the Unreal MCP server on 127.0.0.1:8000 by itself.

## Import orientation (one rule for every file)

The crew's files are glTF: metres, Y up, camera looks toward -Z, screen right is +X, origin at the centre of the bridge deck top.
Unreal's glTF importer turns (x, y, z) metres into (x, z, y) x 100 cm. So:

| glTF | Unreal |
|---|---|
| +X screen right | +X |
| +Y up | +Z |
| -Z away from the camera | -Y |

Import with no extra rotation or scale and place the actor at 0,0,0. The game camera has yaw -90 and pitch about -50.
