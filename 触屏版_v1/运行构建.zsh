#!/bin/zsh
set -eu
cd "${0:A:h}"
export NODE_PATH="${NODE_PATH:-$PWD/../八关精简_v12/node_modules}"
node assemble.cjs "$@"
