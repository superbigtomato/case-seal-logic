# 来源登记与使用范围

本项目为智核工坊针对本件独立制作的数字作品。就工坊有权处分的本件新作，允许本单发包方及其代表的本单客户下载、复制和复验。平台支付本单赏金时，按本单适用的平台条款将本件新作的相应权利转给发包方，涵盖 AI 模型训练与评测、内部分析、改写加工和改编造题。公开仓库只作交付和核验，除托管服务条款和法律另有规定外，不另向公众授予训练、转售或再许可权利。

所有使用受适用法律及第三方有效条款约束。本件不授权用于违法活动，亦不授权利用生成内容开发与所用生成服务提供方竞争的模型。

本说明只涵盖本次固定提交的工坊新作，不包含第三方引擎、通用工具或其他项目。

## 开源依赖

唯一随包第三方依赖是 Three.js r180。以本机已有的 r180 发行文件为来源，两包均保留原始模块、版权声明与完整 MIT 许可，不包含其他项目代码或素材。上游定位见 [three.js r180](https://github.com/mrdoob/three.js/tree/r180) 与下表，模块及许可的本地实测 SHA-256 见 [环境说明](ENV.md) 和 [逐文件摘要](SHA256SUMS)。

| 包内路径 | 原始文件 | 权利主体及依据 |
| --- | --- | --- |
| `starter/vendor/three.core.js` | [build/three.core.js](https://github.com/mrdoob/three.js/blob/r180/build/three.core.js) | © 2010–2025 three.js authors，见 [starter MIT 原文](starter/vendor/LICENSE) |
| `starter/vendor/three.module.js` | [build/three.module.js](https://github.com/mrdoob/three.js/blob/r180/build/three.module.js) | © 2010–2025 three.js authors，见 [starter MIT 原文](starter/vendor/LICENSE) |
| `starter/vendor/LICENSE` | [LICENSE](https://github.com/mrdoob/three.js/blob/r180/LICENSE) | © 2010–2025 three.js authors，见 [starter MIT 原文](starter/vendor/LICENSE) |
| `game/vendor/three.core.js` | [build/three.core.js](https://github.com/mrdoob/three.js/blob/r180/build/three.core.js) | © 2010–2025 three.js authors，见 [game MIT 原文](game/vendor/LICENSE) |
| `game/vendor/three.module.js` | [build/three.module.js](https://github.com/mrdoob/three.js/blob/r180/build/three.module.js) | © 2010–2025 three.js authors，见 [game MIT 原文](game/vendor/LICENSE) |
| `game/vendor/LICENSE` | [LICENSE](https://github.com/mrdoob/three.js/blob/r180/LICENSE) | © 2010–2025 three.js authors，见 [game MIT 原文](game/vendor/LICENSE) |

随包 MIT 原文列出了使用、复制、修改、分发和销售副本等许可条件及免责声明。须保留版权和许可声明。第三方模块的商业使用和其他用途均按原条款另核，不将其列为工坊自有作品，也不代第三方确认专项训练、评测或改写授权。

## 本题新制文件

工坊按虚构业务场景拟题，使用 AI 工具辅助生成文字、三维几何代码、界面、谜面与验收材料。仪器箱、货架、条码纹样及图标均用代码构造，无贴图、实物扫描或外部模型。没有真实生产数据、个人资料、有效凭证、第三方字体文件或购买素材。未纳入投前脚本、既有专有资产和其他委托材料。操作系统字体、Python、Node.js、Playwright 与 Chromium 未随包分发。

下表逐件列出新作与制作来源，按本页使用范围处理。文件摘要见 [SHA256SUMS](SHA256SUMS)。

| 相对路径 | 制作来源 | 适用范围 |
| --- | --- | --- |
| `README.md` | 单题目录与复核入口 | 本件新作 |
| `VERSION` | 独立版本入口 | 本件新作 |
| `brief.md` | 自拟夜班货检模拟委托与玩法约束 | 本件新作 |
| `ENV.md` | 离线启动、版本与依赖清单 | 本件新作 |
| `AGENT-PLAY.md` | 本题独立试玩步骤、坐标样例与评分表 | 本件新作 |
| `VERIFICATION.md` | 据隔离运行和实测报告编制的验收对照 | 本件新作 |
| `SOURCES.md` | 逐文件来源登记与拟议条件 | 本件新作 |
| `SHA256SUMS` | 按本版本实际文件生成的校验清单 | 本件新作 |
| `checks/version.py` | 本题三页版本同步和检查工具 | 本件新作 |
| `checks/audit.py` | 独立组合枚举、起始清单及散列复核工具 | 本件新作 |
| `starter/index.html` | 空架与三视表的本地入口 | 本件新作 |
| `starter/starter.js` | 起始数据读取与表格展示 | 本件新作 |
| `game/index.html` | 本题完整操作台界面与操作手册 | 本件新作 |
| `game/screen.css` | 本题界面、扫描表和窄屏样式 | 本件新作 |
| `game/freight.js` | 仪器箱模型、射线交互、正交切层和拖动旋转 | 本件新作 |
| `game/play.js` | 交互状态、历史、封签与复核流程 | 本件新作 |
| `game/reason.js` | 逐格约束求解及核验逻辑 | 本件新作 |
| `game/tests.html` | 自动测试页面与逐项对照容器 | 本件新作 |
| `game/tests.js` | 通过成品界面执行的预设输入与断言 | 本件新作 |
| `starter/scans.json` | 本题新生成的三视计数、坐标与模拟封签格。两包同题数据 | 本件新作 |
| `starter/rack.js` | 本题新编空架几何、相机和灯光。两包各有独立副本 | 本件新作 |
| `game/scans.json` | 本题新生成的三视计数、坐标与模拟封签格。两包同题数据 | 本件新作 |
| `game/rack.js` | 本题新编空架几何、相机和灯光。两包各有独立副本 | 本件新作 |
| `evidence/R1-v0.1.0.png` | 本题本地渲染截图，R1 | 本件新作 |
| `evidence/R2-A-v0.1.0.png` | 本题本地渲染截图，R2-A | 本件新作 |
| `evidence/R2-B-v0.1.0.png` | 本题本地渲染截图，R2-B | 本件新作 |
| `evidence/R3-A-0-v0.1.0.png` | 本题本地渲染截图，R3-A-0 | 本件新作 |
| `evidence/R3-A-2-v0.1.0.png` | 本题本地渲染截图，R3-A-2 | 本件新作 |
| `evidence/R3-B-0-v0.1.0.png` | 本题本地渲染截图，R3-B-0 | 本件新作 |
| `evidence/R3-B-2-v0.1.0.png` | 本题本地渲染截图，R3-B-2 | 本件新作 |
| `evidence/R3-wrong-v0.1.0.png` | 本题本地渲染截图，R3-wrong | 本件新作 |
| `evidence/R4-conflict-v0.1.0.png` | 本题本地渲染截图，R4-conflict | 本件新作 |
| `evidence/R4-reset-v0.1.0.png` | 本题本地渲染截图，R4-reset | 本件新作 |
| `evidence/game-v0.1.0.json` | 本次隔离运行的浏览器实测输出 | 本件新作 |
| `evidence/narrow-v0.1.0.png` | 本题本地渲染截图，narrow | 本件新作 |
| `evidence/starter-v0.1.0.json` | 本次隔离运行的浏览器实测输出 | 本件新作 |
| `evidence/starter-v0.1.0.png` | 本题本地渲染截图，starter | 本件新作 |
| `evidence/tests-v0.1.0.png` | 本题本地渲染截图，tests | 本件新作 |
| `evidence/touch-v0.1.0.png` | 本题本地渲染截图，touch | 本件新作 |
