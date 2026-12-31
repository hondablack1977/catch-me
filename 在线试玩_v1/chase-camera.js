// Camera only. Never filter the runner's heading, the touch input or the flight clock.
const touchLens = ['phone','tablet'].includes(document.documentElement.dataset.device)
const shotAngle = touchLens ? .52 : .82
const mallAngles = touchLens ? [-.52,.52,-.36,.36] : [-.82,.82,-.56,.56]
function followChase(delta, seconds) {
  // delta is already wrapped to [-pi, pi]. Let small corrections stay inside
  // the frame. Catch up more quickly on a continuing hairpin, without overshoot.
  const gap = Math.max(0, Math.abs(delta) - (touchLens ? .035 : .017))
  const catchUp = Math.min(1, gap / .64)
  // A sustained drift can exceed 220 degrees/s. A fixed lower ceiling
  // eventually crosses the +/-pi wrap and makes the camera reverse.
  const bend = Math.min(1, Math.max(0, (gap - .45) / .31))
  const rate = touchLens ? 2.35 + 3.25 * catchUp + 2 * bend : 5 + 3 * catchUp + bend
  const limit = touchLens ? 1.55 + 2.85 * bend : 2.4 + 2.2 * bend
  const dt = Math.min(seconds, .08)
  return Math.sign(delta) * Math.min(limit * dt, gap * -Math.expm1(-rate * dt))
}
// Anchor the close-up once, relative to the entering view. The bird can be
// coming towards us. Frame its body without orbiting to the other side.
function chaseShot(view, flight, heading) {
  if (view.lensFlight !== flight) {
    view.lensFlight = flight
    const side = Math.sin(flight.yaw - heading) < -.01 ? 1 : -1
    view.lensYaw = heading + side * shotAngle
  }
  return view.lensYaw
}
