# V12.2 源码 · 本地运行与复验

最新版本请打开[在线试玩](https://hondablack1977.github.io/catch-me/online/?v=d8435aefe1)。旧版可下载[离线游戏](来抓我呀·八关精简版V12.html)，用桌面 Chrome 打开。游戏的资源已内嵌，无需运行服务。

## 从源码复验

已在 macOS、zsh、Node.js 22.22.0 和 npm 下验证。在仓库根目录执行以下命令。

```sh
cd 八关精简_v12
npm ci --ignore-scripts --no-fund --no-audit
npm run verify
npm test
```

- `npm run verify` 在临时目录重建游戏和测试页，对照[校验值](验证/版本.sha256)、路线和 [118 项玩法输入](验证/正式版源文件.sha256)。无需下载任何旧版本。
- `npm test` 检查求饶台词的抽取与去重、角色换位、末站胜负、双人错时换乘、八站正面拦截与回放。
- `npm run build` 会写入当前目录。只想另存时用 `CHASE_OUT="$PWD/out" npm run build`。要验证修改后的玩法文件，需先核对改动并更新对应输入清单。

## 代码与素材

[玩法源码](../八关精简源码_v12/)负责角色、碰撞、路线和抓捕。[pack.cjs](pack.cjs) 组合模型、[渲染模块](render/)与材质，生成单文件网页。[residency.js](residency.js) 管理场景资源预热和回收。

使用 [Three.js](three-LICENSE.txt)。办公区的[木地板](https://polyhaven.com/a/wood_floor)、[窗外远景](https://polyhaven.com/a/hotel_rooftop_balcony)、[桌面木纹](https://polyhaven.com/a/wood_table_001)和[环境反光](https://polyhaven.com/a/studio_small_09)来自 Poly Haven，采用 [CC0](https://polyhaven.com/license)。

[回到首页](../README.md) · [路线实测](进度.md) · [Mac 封装](../Mac安装版_V12/README.md)
