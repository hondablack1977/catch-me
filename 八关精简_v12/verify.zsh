#!/bin/zsh
# Rebuild away from the signed-off files and compare both entries.
set -eu
cd "${0:A:h}"
export CHASE_OUT="$(mktemp -d "${TMPDIR:-/tmp}/chase-v12.XXXXXXXX")"
trap 'rm -rf -- "$CHASE_OUT"' EXIT
zsh bundle.zsh
(cd "$CHASE_OUT" && shasum -a 256 -c "$OLDPWD/验证/版本.sha256")
for item in 来抓我呀·八关精简版V12.html 路线变更.json 验证/正式版源文件.sha256;do
  cmp "$item" "$CHASE_OUT/$item"
  print "一致  $item"
done
(cd ../八关精简源码_v12 && shasum -a 256 -c ../八关精简_v12/验证/正式版源文件.sha256)
