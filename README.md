# 寻香 ScentMatch

Discover Your Signature Scent · 让第一次买香水的人也能从熟悉的气味开始。

[English](README_EN.md) · [零基础操作手册](docs/新手指南.md) · [完整需求原文](docs/PRD.md) · [算法](ALGORITHM.md) · [数据来源与使用边界](DATA_SOURCES.md) · [验证说明](docs/TESTS.md)

**公开演示尚未发布。** 本地启动后访问 [本机预览](http://localhost:3000/)。私人云预览地址仅在交付对话中提供。

![寻香首页](docs/desktop.webp)

## 现在能做什么

- 不用注册。快速测试 7 题，深度测试 13–14 题，出现偏好冲突时多一次确认。每一题都可跳过或返回。
- 在 11 类香调、具体香材和 8 幅生活画面中表达喜好。标记特别喜欢的选项，设置排斥程度。可搜索过往香水并指定浓度版本。
- 设定预算、容量、主要场景与扩散距离。深度测试另有气候、留香、双向风格量表、辨识度、气质和中文短句解析。文字只用本地规则，确认前可删除标签。
- 查看偏好报告及最多 5 款推荐，区分匹配分、资料置信度与外部社区评价。硬条件下不足 5 款时如实展示。没提供足够喜好时仅提供试香灵感。
- 浏览 9 个品牌的 61 个香水版本、113 条规格价格记录，收藏、并排比较最多 4 款，按反馈重新计算。保存最近 20 次已完成测试。
- 无广告、统计跟踪、后台服务、付费接口或登录依赖。打开品牌官网或必应搜索时才访问外站，搜索词仅包含品牌、品名、版本和站点限制。资料只在本浏览器保存，不跨设备同步。

<img src="docs/mobile.webp" width="260" alt="手机首页"> <img src="docs/quiz.webp" width="260" alt="气味选择"> <img src="docs/result.webp" width="260" alt="推荐卡片">

## 本地运行

如果拿到交付的 ScentMatch.html，在电脑上直接用浏览器打开即可。源代码目录中的 index.html 需要先启动工具。

安装 Node.js 24 LTS，在解压后包含 package.json 的目录打开终端。第一次运行执行以下两行。

```sh
npm ci
npm run dev -- --port 3000
```

终端显示网址后用浏览器打开。关闭服务按 Ctrl+C。验证、生成静态文件和预览成品可执行以下命令。数据检查与离线打包使用 Python 3.10 或更高版本。

```sh
npm run validate
npm test
npm run build
python3 scripts/offline.py
npm run preview -- --port 3000
```

## 项目结构

| 文件 | 用途 |
|---|---|
| src/main.tsx、src/style.css | React 页面、收藏、反馈、本地记录、响应式布局与减少动效 |
| src/Quiz.tsx、src/model.ts | 测试路径、选项、意象映射与 TypeScript 类型 |
| src/rank.ts | 筛选、加权、相似度、惩罚、解释与多样性重排 |
| src/parse.ts、src/external.ts | 本地关键词与外部评价入口 |
| data/perfumes.json、scripts/import.py | 产品数据和离线批量校验 |
| public/ | 本地 WebP 和图标 |
| tests/ | 模拟画像单元测试与浏览器回归 |
| .github/workflows/ | 验证及手动触发发布 |

采用 React、TypeScript、Vite、原生 CSS 和 Lucide 图标。浏览器本地执行筛选和打分，历史偏好使用余弦与加权 Jaccard。跳过项不计权重，缺少证据会下调置信度。算法中的标签与权重为第一版假设。

## 部署至 GitHub Pages

本地没有关联远程仓库。确认可以上传后再把完整项目放到 GitHub，保留隐藏的 .github 文件夹。默认分支用 main。日常推送只验证代码。**有发布授权时**，在 Settings → Pages 中选择 GitHub Actions，然后到 Actions → Deploy Pages → Run workflow，选择 main 并勾选发布确认。构建成功后任务会自动上传 dist 并给出地址。相对资源路径和井号路由支持项目子目录。发布前务必检查站点可见性，私有仓库也可能生成公开网站。

## 已知局限与后续

品牌官网的非实时快照有地域差异，两大品牌占 45 个版本。未核实的年份、香调分层及留香不补猜。香气图是意象示意，场景与强弱是主观判断。偏好过滤不能用于判断过敏风险。真实推荐效果尚待试香验证。下一步优先补充国内价格与其他品牌、收集经同意的试香反馈、改善问卷与解释，见 [路线图](ROADMAP.md)。

代码采用 MIT。需求原文、产品数据、品牌标记、生成图片、第三方软件有各自的权利边界，详见 [数据说明](DATA_SOURCES.md)。
