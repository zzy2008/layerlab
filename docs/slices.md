# 三组 Bambu Studio 实际切片对照

三组实验使用同一枚原创悬臂斜顶试块。它长 29 mm、宽 18 mm、高 20 mm，顶部向悬臂末端倾斜，距平台 9 mm 处伸出 12 mm。斜顶便于看层线，厚底座便于数墙圈，悬臂下方可以观察支撑。生成所得 STL 为一个闭合、有一致绕序的实体，20 个三角形，体积 6,930 mm³。它只用于离线教学切片，未试打。

## 固定条件

使用 macOS 版 Bambu Studio 2.9.2.62 及随应用提供的系统预设。机型为 Bambu Lab X2D，喷嘴 0.4 mm，耗材为 Bambu PLA Basic，打印板为纹理 PEI，基础工艺为 0.20mm Standard @BBL X2D。首层 0.20 mm，稀疏填充 15%，关闭擦料塔和底部扩边（brim）。基线为常规层高 0.20 mm、2 圈墙、关闭支撑。支撑类型预置为普通自动。三组各自仅更改 `layer_height`、`wall_loops` 或 `enable_support` 其中一项。相同基线在三个实验中复用。

| 分组 | 目标值 | 总层数 | 预计用料 | 预计总时间 |
| --- | --- | ---: | ---: | ---: |
| 层高 | 0.12 mm | 165 | 3.31 g | 13 分 59 秒 |
| 层高 | 0.20 mm | 100 | 3.46 g | 9 分 57 秒 |
| 层高 | 0.28 mm | 71 | 3.82 g | 8 分 12 秒 |
| 墙层数 | 2 圈 | 100 | 3.46 g | 9 分 57 秒 |
| 墙层数 | 3 圈 | 100 | 3.94 g | 10 分 8 秒 |
| 墙层数 | 4 圈 | 100 | 4.44 g | 10 分 24 秒 |
| 自动支撑 | 关闭 | 100 | 3.46 g | 9 分 57 秒 |
| 自动支撑 | 开启 | 130 | 4.29 g | 11 分 8 秒 |

## 阅读这些数值和图像

层数、重量和时间分别取自每份 G-code 头部的 `total layer number`、`total filament weight [g]`、`total estimated time`。时间包含切片器计入的准备时间。开启普通支撑后，切片含独立支撑层，因此总层数变为 130，模型外形高度仍为 20 mm。

层高和支撑图按固定投影绘制全高度挤出路径。墙层数图统一俯视 Z = 6.00 mm 截面。渲染只使用 G-code 给出的实际挤出移动，按切片器的线型着色，省略空驶、擦拭和起止指令。示意线宽经过可读性处理。图例中青色和橙色分别标示模型和支撑。墙截面用青色标示外墙、黄色标示内墙、灰蓝色标示填充。

Bambu Studio 为五个关闭支撑的切片报告悬臂警告，开启支撑的切片没有该警告。渲染表示计划走线。未支撑的悬臂可能在实物打印中下垂。这些估算仅描述本试块、机型、预设及软件版本。

## 从源码复现

在本网站目录运行下列命令。第一条只启动本地切片 CLI，输出 STL、六份输入 3MF、G-code、日志与原始结果。第二条需要 Python 3.11 和 Pillow，从 G-code 重新生成 `src/data/slices.js` 和 WebP 图。父仓库已有 uv 的 mesh 依赖组，可使用其虚拟环境。请选择独立的临时输出目录。

```sh
python3 scripts/slices/generate.py /tmp/layerlab-real-slices
../../.venv/bin/python scripts/slices/extract.py /tmp/layerlab-real-slices
```

其他安装位置可通过 `--studio /path/to/BambuStudio` 指定可执行文件，通过 `--profiles /path/to/profiles/BBL` 指定同版本官方预设目录。临时输出中的每个运行目录都包含 `input.3mf`、`plate_1.gcode`、`result.json` 和 `studio.log`。在线版按需加载走线图，离线打包脚本会将其内联到单文件。
