// Pod base stats and movement tuning from requirements 04 section 5.

export const POD = Object.freeze({
  width: 0.8,                 // meters (tiles); smaller than one tile so it fits a shaft
  height: 0.8,
  moveSpeed: 5,               // m/s, ground and air (FR-PLY-01)
  gravity: 20,                // m/s^2
  terminalSpeed: 14,          // m/s (FR-PLY-02)
  thrustAccel: 34,            // m/s^2 upward while thrusting, until climb speed
  digFuelPerSecond: 1.0,      // FR-DIG-04
  idleFuelPerSecond: 0,
  digAlignSpeed: 6,           // m/s, how fast the pod centers over a tile it digs down into
  rescueHoldSeconds: 3,       // FR-ECO-06
  jumpSpeed: 7.2,             // m/s upward, free (FR-PLY-09): peak about 1.3 m clears one block, lands below fall damage
});
