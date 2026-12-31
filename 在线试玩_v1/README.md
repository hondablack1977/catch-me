# 来抓我呀！ · 在线版

[直接试玩](https://hondablack1977.github.io/catch-me/online/?v=a1a1622888) · [Play in English](https://hondablack1977.github.io/catch-me/online/?v=a1a1622888&lang=en) · [玩法和键位](../README.md)

## 本地运行

已有完整静态站点。在仓库根目录执行下面的命令，再打开 [本机试玩](http://127.0.0.1:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory online
```

## V13.1 的源码从哪里看

- [双人互动](friends.mjs)和[场内效果](friends_fx.js)由[双端接入脚本](rivalry.py)安装。单人练习和双人追逐沿用同一套场景。
- [受光与材质](quality.js)和[角色动作接入](finish.py)共用原有网格和骨骼。[跟随镜头](chase-camera.js)按设备调整转向缓动。
- [公平判定](fairness.py)读取[共享规则](八关精简源码_v12/fairness.mjs)。本目录下的八关精简源码_v12 只保存与仓库根目录基线不同的参考实现和测试。网页直接使用 pack.py 中校验过的基础版本，再接入这些规则。不要覆盖生成基础程序所用的源文件。
- [英文互动词库](locales/en/rivalry.json)包含出招、反制与结算称号。

## 源码与资源

- [桌面玩法](../八关精简源码_v12/)与[渲染](../八关精简_v12/)对应 V12.2，含片场坡面和结算台词。仓库原有的 V12 离线 HTML 仍可单独运行。
- [触屏版](../触屏版_v1/)沿用长路线。[关卡差异](../八站追逐_v22/)在临时目录覆盖共享文件，独立生成手机版和平板版。两种路线的关尾均使用[换乘区修正](transfer_entries.py)。
- [统一入口](入口.html)与[加载器](loader.js)选择设备，复用角色、贴图和配乐。星号匹配的两首 MP3 取自现有 [online/assets](../online/assets/)。保留旧版带指纹的资源供已缓存的页面使用。
- [语言列表](locales/languages.json)与[英文资源](locales/en/)涵盖菜单、标牌、八个场景、八段游乐设施和角色台词。中文为源文。新增语言时登记语言代码，并按英文文件结构补齐译文。网址参数优先于已保存的选择，首次打开时中文浏览器用中文，其他浏览器用英文。切换语言会重载页面，保留角色、起跑位置、单双人模式和起点。
- [翻译接入](localization.py)只在显示时取词，动作判定和台词抽取使用原始数据。调整游戏代码时，需同时复核固定输入校验值和脚本接入点。

## 复现和测试

在仓库根目录执行。已使用 macOS、zsh、Node.js 22、Python 3 和 Chrome 验证。先保留原有 online 目录，新生成的本地站点位于本目录的 site 下。

```sh
cd 八关精简_v12
npm ci --ignore-scripts --no-fund --no-audit
npm test
npm run verify
node pack.cjs
export NODE_PATH="$PWD/node_modules"
cd ../触屏版_v1
zsh 运行构建.zsh
cd ../在线试玩_v1
python3 pack.py --site-only
python3 预览.py --test
node language-catalog-test.mjs
node phone-turn-test.cjs
work=$(mktemp -d)
cp -R ../八关精简源码_v12 "$work/sim"
cp 八关精简源码_v12/* "$work/sim/"
node "$work/sim/fairness-test.mjs"
node language-test.cjs
node tablet-test.cjs site chromium en-US
CATCH_LOCALE=en-US node transfer-entries-test.cjs site desktop-en desktop dual
CATCH_LOCALE=en-US node transfer-entries-test.cjs site tablet-en tablet dual cat
```

使用本机相同依赖时，site 内的全部 18 个文件应与 online 中对应文件一致。若压缩库不同，压缩输出的文件名和入口清单可能变化。关尾测试在入口附近定位角色，模拟同局、错时登乘和回放。平板与手机用浏览器模拟。
