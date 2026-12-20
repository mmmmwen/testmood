# 文字心情判断 · 纯前端版（ES 模块 + Vite）

- 日期：2026-12-20
- 阶段：阶段 0（首版原型）
- 状态：进行中（已完成 ES 模块化改造并接入 Vite；规则自测、Vite 构建、dev/preview 页面均实测通过；待主人运行验收）

## 目标与需求

- 要解决的问题：输入一段中文文字，在浏览器本地判断它透露出的心情，做一个纯前端小实验；卡片飞入动画通过 CDN 引入 anime.js（ES 模块）实现，核心功能离线也能用。
- 核心流程：输入文字（或点示例）→ 点「开始判断」→ 本地规则打分 → 结果卡片飞入 → 展示整体心情、情绪强度、情绪占比与命中线索。
- 不做的范围：本阶段不做后端、数据库、账号、历史记录，也不调用任何云端 API；不做真正的语义理解。
- 验收标准：
  - 通过 Vite 开发/预览服务器访问（开发：`npm run dev`，默认 `http://localhost:5173`；预览：`npm run preview`，默认 `http://localhost:4173`），控制台无报错；ES 模块不能直接双击 `file://` 打开；核心判断不依赖网络，卡片动画通过 CDN 动态 import anime.js ESM（断网/失败时自动退化为无动画或 CSS 淡入，功能照常）；
  - 5 个示例分别给出对应心情（开心 / 难过 / 生气 / 焦虑 / 平静）；
  - 空输入有提示；否定词、程度词、感叹号、表情符号按规则参与判断；
  - 首屏主卡片有飞入动画，每次判断后结果卡片飞入；
  - 页面在手机宽度下也可正常使用。

## 方案与取舍

- 技术选择：HTML、CSS、JavaScript（**ES 模块**）+ **Vite v8.4.4**（仅作开发服务器与构建工具，装在 `devDependencies`）；不使用前端框架或外部字体。卡片飞入动画通过 CDN 的 anime.js v4 ESM 版本（`animejs@4.1.4/+esm`），在 `js/animations.js` 中用动态 `import()` 加载；判断规则全部用原生 JS 实现。`package.json` 由 `npm init` 生成后精简，保留 `name` / `version` / `private` / `type: module` 与 `dev` / `build` / `preview` / `test` 脚本；`package-lock.json` 锁定精确版本（保留），`node_modules/` 与 `dist/` 写入 `.gitignore`。
- 模块分工（ES 模块化 + Vite）：
  - `index.html`：页面结构，也是 Vite 的入口；只保留一个入口 `<script type="module" src="js/main.js">`（模块脚本默认延迟执行），不再用全局 `<script>` 引 `script.js` 或 anime.js；`<head>` 内联脚本仍负责首屏 `.preload-anim` 防闪动与 4 秒兜底。
  - `style.css`：样式（卡片、按钮、结果卡片、情绪占比条、响应式、焦点样式、`preload-anim` 防闪动与 CSS 淡入兜底）。
  - `js/mood.js`：情绪词库与判断规则（纯逻辑、不碰 DOM），对外 `export { analyzeMood, MOOD_INFO, MOOD_ORDER }`；词库、否定词、程度词等为模块内部私有。
  - `js/examples.js`：示例句子，`export const EXAMPLES`。
  - `js/animations.js`：动态 `import(ANIME_CDN)` 加载 anime.js ESM，导出 `playEntranceAnimation`、`playResultAnimation(resultEl)`；负责首屏与结果卡片动画、减少动态效果处理、CDN 失败/异常降级。
  - `js/main.js`：入口模块；`import` 规则、示例与动画三个模块；负责 DOM 查询、渲染结果、事件绑定，并在浏览器里调用 `initPage()`。
  - `test.js`：ES 模块自测，`import { analyzeMood } from './js/mood.js'`。
  - `package.json`：由 `npm init -y` 生成并精简；`scripts` 为 `dev: vite`、`build: vite build`、`preview: vite preview`、`test: node test.js`；`devDependencies` 只有 `vite`（`^8.4.4`），运行时依赖为空（anime.js 仍走 CDN）。
  - `package-lock.json`：由 `npm install` 生成，锁定 Vite 及间接依赖的精确版本。
  - `.gitignore`：忽略 `node_modules/`、`dist/`、`.DS_Store`（依赖与构建产物可重建，不进版本库）。
  - `dist/`：`npm run build` 生成的产物（`index.html` + `assets/index-*.js` + `assets/index-*.css`），可重建，不是源码。
  - 旧的根目录 `script.js` 已移除（逻辑拆入 `js/` 下四个模块，不再存在重复入口）。
- Vite 接入要点：
  - `index.html` 位于项目根目录，Vite 直接把它当入口；`js/main.js` 等相对 import 与 `style.css` 无需改路径即可被 Vite 解析。
  - `npm run dev`：启动开发服务器（默认 5173，支持热更新），直接按模块源码提供页面。
  - `npm run build`：Rollup 生产构建，把 4 个 JS 模块合成一个带 hash 的 JS 文件、把 `style.css` 抽成带 hash 的 CSS 文件，写入 `dist/`；`index.html` 中的脚本/样式引用被改写为 `/assets/...`。
  - `npm run preview`：本地静态服务 `dist/`（默认 4173），用于上线前检查构建产物。
  - 生产构建后 `js/animations.js` 里的 `import(ANIME_CDN)` 仍保持为运行时动态导入，anime.js 不进入 bundle；离线/失败仍按原降级逻辑处理。
  - `vite` 放在 `devDependencies`（只是开发/构建时的工具，不会打进网站运行代码）；`node_modules/` 由 `npm install` 生成，可随时重建。
- 动画与 CDN 方案：
  - 引用：`https://cdn.jsdelivr.net/npm/animejs@4.1.4/+esm`；在 `js/animations.js` 中用 `await import(ANIME_CDN)` 加载，再取具名导出 `{ animate }`。不再依赖全局 `window.anime`，也不再在 HTML 里放 anime.js 的 `<script>` 标签。`loadAnime()` 会缓存同一个 Promise，只加载一次；动态 import 的失败会被 `catch` 接住，不会让 `main.js` 整张模块图报废。
  - 首屏：`.hero` 淡入上移 18px；`.card` 主卡片从右侧飞入——`opacity 0→1`、`translateX 110px→0`、`translateY 36px→0`、`rotate 5deg→0`、`scale 0.94→1`，900ms，延迟 120ms，`ease: "outQuart"`。
  - 结果：每次判断后 `.result` 卡片飞入——`opacity 0→1`、`translateX 80px→0`、`translateY 36px→0`、`rotate 2.5deg→0`、`scale 0.96→1`，750ms，`ease: "outQuart"`；卡片内 5 个块各自再延迟 70ms（从 180ms 起）淡入上移 14px。
  - 防闪动与降级：`<head>` 内联脚本在允许动效时先给 `<html>` 加 `.preload-anim` 隐藏首屏，4 秒超时兜底；模块脚本加载失败（`onerror`）、anime.js 动态 import 失败（`loadAnime()` 返回 `null`）、动画调用抛错时，都会移除 `.preload-anim` 或退回 CSS 淡入（`.result.is-fresh`），页面始终可用。若等待 CDN 超过 4 秒兜底超时，首屏已显示，则即使 anime.js 随后加载也不再重播首屏飞入，避免“先显示又消失”。
  - 无障碍：`prefers-reduced-motion: reduce` 时不隐藏、不播放 anime 动画，结果直接用 CSS 淡入兜底（该媒体查询下 CSS 动画也被禁用，立即显示）。
  - anime.js v4 用法要点：ESM 具名导出 `animate`；动画属性值用 `[起始, 结束]` 数组；缓动名如 `outQuart`、`outCubic`；`playEntranceAnimation` / `playResultAnimation` 因要等待动态 import 而变为 `async`。
- 判断规则（`js/mood.js` 的 `analyzeMood`）：
  1. 词库匹配：`LEXICON` 中的情绪词 + `EMOJI_LEXICON` 中的表情符号，按词长从长到短匹配，避免重复计分；
  2. 否定词：词前 4 个字符内（不跨标点）出现「不、没、没有、不是、不太……」时，情绪转向相反方向并乘 0.8；
  3. 程度副词：词前出现「很、非常、特别、太……」等时乘 1.3～1.7；出现「有点、稍微、一点……」时乘 0.5～0.6；
  4. 感叹号：存在情绪线索时，每 1 个感叹号给当前最强情绪加 0.35（最多 3 个）；
  5. 结果判定：开心 / 难过 / 生气 / 焦虑 的合计分达到 0.6 且最高者不低于「平静」分时，取最高者；否则为「平静」；
  6. 情绪占比 = 各类得分 ÷ 总分；情绪强度 = `1 - e^(-总分/2)` 换算成 0～100%。
- 备选方案及未选原因：
  - 调用大模型/情感分析 API：需要后端和密钥，超出本阶段「纯前端」范围，留到阶段 3；
  - 其他动画库或用 npm 安装 anime.js：按主人要求用 CDN 引用，省去本地文件；离线时降级为无动画而不是把库放进项目；
  - 用 CSS `@keyframes` 做飞入：不依赖网络，但缓动、逐块延迟和多目标统一写法不如 anime.js 直观；保留 CSS 淡入兜底；
  - 静态 `import ... from "https://…/+esm"` 顶层引入 anime.js：写法更短，但 CDN 失败会让整个模块图加载失败、页面失去交互；改用动态 `import()` + `try/catch` 保留降级能力。
  - 手写并维护自己的静态服务器命令（如 `python -m http.server`）：本次主人要求安装 Vite，改由 `npm run dev` / `npm run preview` 承担开发与预览；Vite 同时提供生产构建、热更新和产物压缩。

## 运行与测试

- 安装/启动命令（在项目目录执行）：
  ```bash
  npm install        # 首次拿到项目或依赖变更后执行（当前已安装）
  npm run dev        # 启动 Vite 开发服务器，默认 http://localhost:5173
  npm run build      # 生产构建，产物输出到 dist/
  npm run preview    # 本地预览 dist/ 构建产物，默认 http://localhost:4173
  npm test           # 规则自测（node test.js）
  ```
  因为使用 ES 模块，**不能直接双击 `index.html`（file://）打开**；卡片动画需联网从 CDN 加载 anime.js。端口被占用时 Vite 会自动换端口（以终端输出为准），加 `-- --port 5173 --strictPort` 可固定端口。
- 测试命令与结果：
  - 规则自测（2026-12-20）：`npm test`（即 `node test.js`）→ `全部 14 个用例通过`（覆盖 5 个示例、否定词、表情符号、只有感叹号、空字符串等）。ES 模块化与 Vite 接入后重跑仍全部通过。
  - Vite 安装与构建（2026-12-20）：`npm install -D vite` 成功安装 vite v8.4.4（新增 16 个包，审计 0 漏洞）；`npm run build` 通过——`vite v8.4.4`，`8 modules transformed`，输出 `dist/index.html`（约 4.55 kB）、`dist/assets/index-BZiPRygU.css`（约 6.11 kB，gzip 2.08 kB）、`dist/assets/index-BeveSFiq.js`（约 11.94 kB，gzip 5.12 kB）。
  - Vite dev / preview 浏览器实测（2026-12-20，本机 Chrome 无头模式 + DevTools 协议）：
    - dev（`127.0.0.1:5199` 临时端口）：`GET /`、`/js/main.js`、`/js/mood.js`、`/js/animations.js`、`/style.css` 均返回 200；打开页面后主卡片可见、控制台/页面错误 0；点击「平静」示例后结果正常显示（标签「平静」），错误 0。
    - preview（`127.0.0.1:4173` 临时端口，服务 `dist/`）：入口 HTML 引用 `/assets/index-BeveSFiq.js` 与 `/assets/index-BZiPRygU.css`；打开页面后主卡片可见、错误 0；点击「开心」示例后结果显示（标签「开心」、3 条线索），错误 0。
  - 此前 ES 模块化时的浏览器实测（2026-12-20，静态 HTTP 服务，无 Vite）：
    - 模块加载：`/js/main.js`、`/js/mood.js`、`/js/examples.js`、`/js/animations.js` 与 `https://cdn.jsdelivr.net/npm/animejs@4.1.4/+esm` 全部加载成功，控制台/页面错误 0。
    - 首屏：CDN 冷加载约 4.09 秒（超过 4 秒兜底）时，页面先按兜底直接显示（主卡片 `opacity=1`、`preload-anim` 已移除），没有闪动；资源缓存后再次加载，在 0.15 秒观察到飞行中（`opacity≈0.03`、transform 带位移/旋转），1.08 秒后 `opacity=1`、transform 归零、`.hero` 不透明度 1、错误 0。
    - 结果动画：点击「开心」示例后 0.06 秒观察结果卡片飞行中（`opacity≈0.34`、带位移/旋转）；结束后 `opacity=1`、transform 归零、内部 5 个块不透明度均为 1、开心情绪条满宽 534px 且为主题色、线索 3 条、错误 0。
    - CDN 失败模拟（阻断 `*cdn.jsdelivr.net*` 并禁用缓存）：加载 1.3 秒后主卡片 `opacity=1`、transform 为 none、`preload-anim` 已移除；点击「生气」示例后结果正常显示（`opacity=1`，class 含 `is-fresh`，情绪条正常），错误 0。
    - `prefers-reduced-motion: reduce` 模拟：主卡片直接可见（`opacity=1`、transform 为 none），点击后结果立即可见（`opacity=1`，class 含 `is-fresh`），错误 0。
- 构建命令与结果：`npm run build`（Vite 生产构建）已通过，产物在 `dist/`；`dist/` 与 `node_modules/` 均可重建，已写入 `.gitignore`。

## 结果与证据

- 已实际验证的流程：
  - Node 以 ES 模块方式导入 `js/mood.js` 的 `analyzeMood`，跑完 `test.js` 的 14 个用例全部通过；输出示例：开心 → happy（89%）；难过 → sad（81%）；生气 → angry（82%）；焦虑 → anxious（74%）；平静 → calm（0%）。
  - Vite 生产构建成功生成 `dist/`，dev 与 preview 服务器用无头 Chrome 打开、点击示例均正常，控制台/页面错误 0。
  - 静态 HTTP + 无头 Chrome 验证过模块加载、首屏/结果飞入动画、CDN 失败降级、`prefers-reduced-motion` 四种情况（临时截图未存入项目）。
- 截图/演示位置：暂无（项目内不存截图；动态效果启动 `npm run dev` 后在浏览器打开观看）。
- 未验证或未部署的内容：未做手机真机检查（仅写了响应式样式，并在 1000px 宽无头浏览器窗口下查看）；未做主人手动的视觉验收；未部署到公网；未在 `dist/` 上实际部署到 Nginx/静态托管。

## 已知问题

- 词库与规则是启发式的，不是真正理解语义：反讽、双重否定（如「不是不开心」）、复杂上下文可能判断不准；
- 每次只分析当前输入，不保存历史记录（计划在阶段 2 加入）；
- 单次输入上限 500 字符（由输入框 `maxlength` 限制）；
- 未命中任何情绪词时统一显示「平静」，强度 0%，这只是「没有发现情绪线索」，不代表文本一定平静；
- ES 模块不能直接双击 `index.html`（file://）打开，需要经本地服务器访问（现用 `npm run dev` / `npm run preview`，或任意静态服务器）；
- 卡片飞入动画依赖 CDN（`animejs@4.1.4/+esm`）：冷加载实测约 4 秒；断网、被拦截或超过 4 秒兜底时不会播放首屏飞入动画（页面先直接显示），结果卡片退回 CSS 淡入；anime.js 仍留在运行时 CDN 动态 import，没有进入 Vite 打包产物；
- 生产构建默认把资源路径写成 `/assets/...`（`base: '/'`），以后若要部署到子路径（如 `example.com/sub/`）需要配置 `base`；
- Vite 8 需要较新的 Node（本机在 Node v24.19.0 下实测通过），旧 Node 环境可能无法启动；
- 连续快速点击示例/判断按钮时，结果卡片与内部块会重新从头播放动画；上一轮动画可能短暂重叠，但最终状态一致。

## 复盘

- 做得好的：按职责拆成 `js/mood.js`（纯规则）、`js/examples.js`（数据）、`js/animations.js`（动画）、`js/main.js`（页面与入口），依赖关系都写成 `import`/`export`；规则模块脱离 DOM，可在 Node 中直接 import 自测；`index.html` 只留一个模块入口，`.preload-anim` 与 CSS 淡入兜底继续生效；接入 Vite 时入口就在项目根目录，无需改动模块代码与路径即可直接构建。
- 卡住与解决：ES 模块必须经 HTTP(S) 加载，`file://` 双击会被浏览器的跨源规则拦住；Node 直接运行含 `export` 的 `.js` 需要 `package.json` 的 `"type": "module"`；动态 import 的 CDN 资源在慢网络下可能晚于首屏 4 秒兜底，因此增加“兜底已显示就不重播首屏动画”的判断，避免先显示又消失；把旧根目录 `script.js` 删除，避免与模块入口重复执行；`npm init -y` 自动生成的 `description` / `main` / `type: commonjs` 等字段已清理并改回 `"type": "module"`。
- 下次改进（建议）：已完成 npm 初始化与 Vite 接入，下一步可以由主人运行 `npm run dev` 验收；之后可继续按课程 4.2 把 anime.js 也改为 npm 依赖（去掉 CDN 慢加载），或按 4.4/4.6 配置部署与 `base`，再决定是否加历史记录、边界用例或后端接口。
