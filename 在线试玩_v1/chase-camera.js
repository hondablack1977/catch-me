// Camera only. Never filter the runner's heading, the touch input or the flight clock.
const touchLens = ['phone','tablet'].includes(document.documentElement.dataset.device)
const shotAngle = touchLens ? .52 : .82
const mallAngles = touchLens ? [-.52,.52,-.36,.36] : [-.82,.82,-.56,.56]
const panByRunner = new WeakMap()
// The character turns first. Each camera builds up its own pan velocity.
// Stay quiet on small corrections, but leave enough speed for a sustained
// 3.95 rad/s drift without wrapping round and reversing the view.
function followChase(delta, seconds, view, runner) {
  if (seconds <= 0) return 0
  const dt = Math.min(seconds, .08)
  const direction = Math.sign(delta)
  const gap = Math.max(0, Math.abs(delta) - (touchLens ? .055 : .037))
  let pan = panByRunner.get(runner)
  if (!pan || pan.view !== view || pan.zone !== runner.zone ||
      pan.stage !== runner.course?.id || pan.time > runner.time) {
    pan = {view, zone: runner.zone, stage: runner.course?.id, speed: 0}
    panByRunner.set(runner, pan)
  }
  // Compare successive heading errors after subtracting our own last pan.
  // Only accelerate for a turn away from the camera. When a driver steers
  // back towards the lens, brake rather than chasing the reversal.
  const previous = pan.delta ?? delta
  const rotation = Math.atan2(Math.sin(delta - previous), Math.cos(delta - previous))
  const rate = Math.max(0, direction * rotation / dt)
  const fast = Math.min(1, Math.max(0, (rate - 1.9) / 1.95))
  const hard = Math.min(1, Math.max(0, (gap - .67) / .18))
  // A collision can swing the body while taking most of its speed away.
  // Do not whip the camera with it. The angle guard still covers a U-turn
  // from rest, including turning in place while facing a wall.
  const moving = Math.min(1, Math.max(0, (Math.abs(runner.speed) - 2.8) / 3.2))
  pan.pivot = moving < 1 && fast > 0 ? (pan.pivot || 0) + dt : 0
  const sustained = Math.min(1, Math.max(0, (pan.pivot - .10) / .08))
  const bend = Math.max(hard, fast * Math.max(moving, sustained))
  const mid = Math.min(1, Math.max(0, (gap - .43) / .19))
  const follow = (touchLens ? 2.16 : 2.38) + 1.6 * mid + 2.95 * bend
  const limit = (touchLens ? 1.46 : 1.59) + 2.62 * bend
  const desired = Math.min(4.02, limit, gap * follow)
  // A correction in the opposite direction brakes the current pan first.
  // Never let stored momentum drag the player past the new heading.
  const speed = Math.max(0, pan.speed * direction)
  const response = desired < speed ? 12 : 10 + 6 * bend
  const next = speed + (desired - speed) * -Math.expm1(-response * dt)
  pan.time = runner.time
  pan.speed = direction * next
  const change = direction * Math.min(gap * -Math.expm1(-8 * dt), next * dt)
  pan.delta = delta - change
  return change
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
