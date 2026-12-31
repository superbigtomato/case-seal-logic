# 封箱复核

Three.js · 推理解谜 · 困难 · 单题

12 台仪器、27 个货位、三面扫描。玩家需要分清摆错、证据不足、证据矛盾和唯一放行。

[试玩说明](AGENT-PLAY.md) · [运行环境](ENV.md) · [测试记录](VERIFICATION.md) · [制作方式、来源与许可](SOURCES.md)

![三面扫描全部吻合，但两种摆法仍需封签区分](evidence/R2-A-v0.1.0.png)

## 四件交付材料

| 项目 | 入口 | 检查方式 |
| --- | --- | --- |
| 原始委托 | [brief.md](brief.md) | 按 R1–R4 查输入、操作、预期 |
| 起始工程与素材 | [starter/index.html](starter/index.html)、[扫描表](starter/scans.json) | 独立启动，只见空架与线索 |
| 可复现环境 | [ENV.md](ENV.md) | 在两次空目录试验中核对 WebGL2、r180 和文件摘要 |
| 可玩参考成品 | [game/index.html](game/index.html) | 独立操作、核验、撤回、重置和重玩 |

请按环境说明分别运行两个工程。页面通过本机静态服务加载。仅向解题者提供 `brief.md` 与 `starter/`。其余文件为参考成品、验收材料和维护资料，包含解答。

## 评审与维护

- [可执行测试页](game/tests.html) 在成品服务内运行，显示四项预期、实测与分数。
- [Agent 试玩表](AGENT-PLAY.md) 提供独立鼠标路径、逐层坐标和评分规则。
- [实测记录](VERIFICATION.md) 附两种路径的逐项对照、截图与扫描推理复核。
- [SHA256SUMS](SHA256SUMS) 列出除清单自身外每个文件的摘要。[VERSION](VERSION) 是版本入口。

## 从仓库复跑

从固定提交下载源码压缩包，解压后在根目录运行以下命令。清单会检查目录中每个文件，请使用干净的解压目录，勿在带 Git 元数据的工作目录中核验。

```sh
python3 -IB checks/audit.py
cd game
python3 -m http.server 8531 --bind 127.0.0.1
```

在浏览器打开本机 8531 端口的首页开始试玩，打开同一地址下的 tests.html 复跑自动测试。启动和隔离起始工程的步骤见 [ENV.md](ENV.md)。
