set -eu
cd "${0:A:h}"
export NODE_PATH="${NODE_PATH:-$PWD/node_modules}"
export CHASE_OUT="${CHASE_OUT:-$PWD}"
export PROBE="$CHASE_OUT/.probe"
mkdir -p "$PROBE" "$CHASE_OUT/验证"
node - <<'JS'
const fs=require('fs'),crypto=require('crypto'),fields='aisle.mjs attractions.mjs chairs.mjs desk-rally.mjs floorplan.json midway-games.mjs neon.js path.mjs peaks.json playground.mjs pranks.mjs routes.json tabletop.mjs world.mjs'.split(' ')
fs.writeFileSync(require('node:path').join(process.env.CHASE_OUT,'路线变更.json'),JSON.stringify(Object.fromEntries(fields.map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync('../八关精简源码_v12/'+n)).digest('hex')])),null,2))
JS
node pack.cjs
node pack.cjs --qa
cd "$CHASE_OUT"
shasum -a 256 来抓我呀·八关精简版V12.2.html .probe/high.html > 验证/版本.sha256
