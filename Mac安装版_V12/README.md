# Mac 版 · Apple 芯片

本目录提供 [Electron 封装源码](封装/)。想直接游玩，可以下载[同一版本的离线网页](../八关精简_v12/来抓我呀·八关精简版V12.html)并用桌面 Chrome 打开。仓库未附带 DMG。

## 本地封装

在 Apple 芯片 Mac 上准备好 Python 3、pip、zsh 和 macOS 命令行工具。从 Electron 45.8.2 官方发行包中取出 `electron-v45.8.2-darwin-arm64.zip`，将文件另存为工作目录中的 `darwin.zip`。保留压缩包原始内容，脚本会核对运行时和游戏的 SHA-256。

在仓库根目录运行以下命令，将第一行路径换成实际工作目录的绝对路径。

```sh
work="/path/to/work"
python3 -m pip install --target "$work/layoutlibs" ds-store
zsh Mac安装版_V12/封装/build.zsh "$work"
```

打开生成的 `Mac安装版_V12/来抓我呀-V12-Mac-Apple芯片.dmg`，把游戏拖入“应用程序”。弹出磁盘映像后即可离线运行。按 P 暂停，按 Command + Q 退出。

本地原包在 M5 Pro 上验证过。最低声明系统为 macOS 13，仅支持 Apple 芯片。本地临时签名未经 Apple 公证，系统可能提示无法验证开发者。

[返回首页](../README.md)
