# 文字心情判断 · React + Vite 版

- 日期：2026-12-23（index.html 精简为纯挂载点，元信息与首屏准备移入 React/入口）
- 状态：进行中（React 化、页面实测与 Vite 构建通过；尚未重新部署到服务器）

## 目标与需求

- 要解决的问题：输入一段中文文字，在浏览器本地判断它透露出的心情；提供首页与「关于我们」页面，并作为 React + Vite 练手项目维护。
- 核心流程：首页输入文字（或点示例）→ 点「开始判断」→ 本地规则打分 → 结果卡片飞入 → 展示整体心情、情绪强度、情绪占比与命中线索；顶部导航可在「首页」与「关于我们」之间切换。
- 不做的范围：不做后端、数据库、账号、历史记录，也不调用任何云端 API；不做真正的语义理解。
- 验收标准：
  - `npm run dev` / `npm run build` + `npm run preview` 正常，控制台无报错；ES 模块不能直接双击 `file://` 打开；
  - 输入时字数计数即时更新（`当前字数 / 500`），清空后归零；
  - 5 个示例分别给出对应心情，空输入给出提示；
  - 「关于我们」可通过导航进入，可直达 `#/about` 并刷新，也可返回首页；
  - 卡片飞入动画保持可用；anime.js 加载失败或 `prefers-reduced-motion` 下自动降级；
  - 页面在手机宽度下也可正常使用。

## 技术栈与依赖

- 运行时：React 19（`react`、`react-dom`），全部界面由 React 组件渲染。
- 构建/开发：Vite 8.4.4 + `@vitejs/plugin-react` 6.3.1（`devDependencies`）。
- 模块：ES 模块（`"type": "module"`）；规则自测 `test.js` 用 Node 直接运行，不依赖测试框架。
- 动画：`src/animations.js` 中通过动态 `import('animejs')` 加载 npm 安装的 anime.js v4（`animejs@4.1.4`，已改为本地依赖，不再走 CDN）。
- 样式：原生 CSS（`src/style.css`），未引入 UI 库或外部字体。
- 路由：自写极简 hash 路由（`#/`、`#/about`），未引入 react-router 等路由库。
- `package.json` 脚本：`dev: vite`、`build: vite build`、`preview: vite preview`、`test: node test.js`。

## 目录结构

```
index.html              仅挂载点：<div id="root"></div> 与 /src/main.jsx 入口
vite.config.js          启用 @vitejs/plugin-react
package.json / package-lock.json
test.js                 规则自测（import src/mood.js）
src/
  main.jsx              总入口：设置 html lang 与首屏 preload、createRoot(...).render(<App />)、引入 style.css
  App.jsx               文档元信息（title/meta）、hash 路由状态、MoodPage/AboutPage 切换
  pages/
    MoodPage.jsx        首页：NavBar + PageHeading + InputCard + ResultCard + Footer
    AboutPage.jsx       「关于我们」：NavBar + PageHeading + 关于内容卡片 + Footer
  components/
    NavBar.jsx          顶部导航（首页 / 关于我们）
    PageHeading.jsx     页面标题区（eyebrow / h1 / subtitle，可复用）
    InputCard.jsx       输入卡片：文字输入、计数、校验、按钮、示例、清空
    ExamplePicker.jsx   示例按钮组（由 InputCard 使用）
    ResultCard.jsx      结果卡片组件（forwardRef，接收 result）
    Footer.jsx          页脚
  mood.js               词库 + analyzeMood 规则，导出 analyzeMood/MOOD_INFO/MOOD_ORDER
  site.js               站点数据：meta、导航、页脚、页面文案、示例、结果卡片文案
  animations.js         首屏与结果卡片动画（anime.js 动态导入 + 降级）
  style.css             全部样式（原样式 + 导航 + 关于我们页面样式）
```

旧的根目录 `js/`（`main.js` 等）与 `style.css` 已移除，逻辑与样式迁移到 `src/`。

## 相比原纯 JS 版本改了什么

1. **入口与挂载方式**
   - 原来：`index.html` 直接写完整页面结构与内容，`<script type="module" src="js/main.js">` 手动查找和更新 DOM。
   - 现在：`index.html` 只保留字符集声明、`<div id="root"></div>` 和 `/src/main.jsx`；`lang`、首屏 preload、`title` 与 `meta` 由入口和 React 组件接管，其余结构写在 JSX 组件里。
2. **页面交互改为状态驱动**
   - 原来：`textarea.value` 是隐式数据源，`input` 事件里手动 `updateCount()`、手动 `innerHTML`/`createElement` 重建结果。
   - 现在：`MoodPage` 用 `useState` 保存 `text`、`error`、`result`；输入框是受控组件（`value={text}` + `onChange`）；计数直接由 `{text.length} / {MAX_LEN}` 派生；结果由 `{result && <ResultCard ... />}` 自动渲染，不再手写 DOM 创建逻辑。
   - 清空就是 `setText('')`、`setResult(null)`，计数和结果界面自动归零/消失。
3. **组件拆分**
   - 原来：一个 `js/main.js` 里集中了 DOM 引用、渲染、事件和规则调用。
   - 现在：`App`（路由）→ `MoodPage` / `AboutPage`（各自包含 `NavBar`、`PageHeading`、`Footer`）→ `MoodPage` 内含 `InputCard`（再含 `ExamplePicker`）与 `ResultCard`；页面静态数据统一由 `site.js` 提供，规则与动画在 `mood.js`、`animations.js`。
4. **新增导航与「关于我们」页面**
   - `App` 监听 `hashchange`：`#/` 为首页，`#/about` 为关于我们；`NavBar` 用 `<a href="#/...">` 切换并高亮当前页。
   - 「关于我们」介绍项目来源、功能、判断边界、技术栈和源码链接；直达 `#/about` 或刷新都可打开，返回首页不整页刷新（hash 路由不需要服务器重写规则）。
   - `App` 在路由变化时滚到页面顶部；`AboutPage` 挂载时移除首屏 `preload-anim`，避免被首屏动画的隐藏样式挡住。
5. **动画仍通过 ref + effect 复用**
   - 原来：在 `renderResult` 末尾直接调用 `playResultAnimation(resultEl)`；`initPage()` 末尾调用 `playEntranceAnimation()`。
   - 现在：`MoodPage` 用 `resultRef` 和 `result` 的 `useEffect` 在结果渲染后调用 `playResultAnimation(resultRef.current)`；首次挂载的 `useEffect` 调用 `playEntranceAnimation()`；`ResultCard` 用 `forwardRef` 把 `<section>` 暴露给 `resultRef`。
   - 动画模块逻辑、动态 `import()` 加载 anime.js、失败/减少动态效果降级保持不变（2026-12-22 已将 anime.js 从 CDN 改为 npm 本地依赖）。
6. **测试**
   - `test.js` 只改了导入路径：`./js/mood.js` → `./src/mood.js`；规则逻辑未变，14 个用例仍全部通过。
7. **依赖与构建产物**
   - 新增 `react`、`react-dom`（`dependencies`）与 `@vitejs/plugin-react`（`devDependencies`）；`vite.config.js` 启用 React 插件。
   - 构建后 `dist/` 体积从约 12 kB JS 增至约 235 kB JS（包含 React 运行时），属预期。

## 判断规则（`src/mood.js` 的 `analyzeMood`）

1. 词库匹配：`LEXICON` 中的情绪词 + `EMOJI_LEXICON` 中的表情符号，按词长从长到短匹配，避免重复计分；
2. 否定词：词前 4 个字符内（不跨标点）出现「不、没、没有、不是、不太……」时，情绪转向相反方向并乘 0.8；
3. 程度副词：词前出现「很、非常、特别、太……」等时乘 1.3～1.7；出现「有点、稍微、一点……」时乘 0.5～0.6；
4. 感叹号：存在情绪线索时，每 1 个感叹号给当前最强情绪加 0.35（最多 3 个）；
5. 结果判定：开心 / 难过 / 生气 / 焦虑 的合计分达到 0.6 且最高者不低于「平静」分时，取最高者；否则为「平静」；
6. 情绪占比 = 各类得分 ÷ 总分；情绪强度 = `1 - e^(-总分/2)` 换算成 0～100%。

## 运行与测试

```bash
npm install        # 首次或依赖变更后
npm run dev        # 开发服务器，默认 http://localhost:5173
npm run build      # 生产构建 → dist/
npm run preview    # 预览 dist/，默认 http://localhost:4173
npm test           # 规则自测（node test.js）
```

ES 模块不能直接双击 `index.html`（file://）打开；卡片动画使用的 anime.js 已通过 npm 本地安装并随构建打包，不再依赖 CDN。

- **规则自测（2026-12-21）**：`npm test` → 全部 14 个用例通过。
- **Vite 构建（2026-12-21）**：`npm run build` 通过，23 modules transformed，输出：
  - `dist/index.html` 1.20 kB
  - `dist/assets/index-*.css` 7.70 kB（gzip 2.37 kB）
  - `dist/assets/index-*.js` 235.21 kB（gzip 75.13 kB）
- **浏览器实测（2026-12-21，本机 Chrome 无头 + DevTools 协议）**：
  - dev 服务器：首页标题「文字心情判断」、计数 `0 / 500`、主卡片可见、控制台错误 0；打开 `#/about` 显示「关于文字心情判断」且导航高亮「关于我们」、错误 0。
  - preview（服务 `dist/`）：首页初始计数 `0 / 500`、错误 0；在输入框键入「今天很开心」→ 计数变为 `5 / 500`；点「开始判断」→ 结果显示「开心」、1 条线索、opacity 1、错误 0；点「清空」→ 输入框空、计数 `0 / 500`、结果消失；点「开心」示例 → 计数 `35 / 500`、结果「开心」、3 条线索。
  - 导航：点「关于我们」→ hash 变为 `#/about`、显示关于页面、导航高亮正确，且页面未整页刷新（用标记变量确认保留）；直接打开 `#/about` 也能正常显示；点回首页后输入与计数正常。
  - 截图临时保存用于核对布局（未存入项目）。

## 结果与证据

- 已实际验证：规则测试 14/14；Vite dev 与 preview 两种模式页面渲染、字数统计、判断结果、清空、示例、导航切换、关于我们直达与返回均正常，控制台无错误。
- 未验证 / 未完成：未做手机真机检查（写了响应式样式并在 1000px 宽无头浏览器查看）；未做主人手动视觉验收；**尚未提交 Git、未推送到 GitHub、未重新部署服务器 8080**。

## 已知问题与说明

- 规则是启发式的，反讽、双重否定、复杂上下文可能判断不准；仅供娱乐与练习。
- 无历史记录，每次刷新/切走再回来状态会重置；单次上限 500 字；未命中情绪词时统一显示「平静」、强度 0%。
- 顶栏「关于我们」使用 hash 路由（`#/about`）；首屏飞入动画只在首次进入首页时播放，从关于页返回首页时不再重播（`preload-anim` 已移除，跳过重播避免闪动）。
- 结果卡片动画依赖 npm 包 `animejs@4.1.4`（本地安装，已不再请求 CDN）；加载失败时无飞入动画或退回 CSS 淡入，核心功能不受影响；anime.js 仍通过动态 `import('animejs')` 懒加载，由 Vite 打包为独立 chunk。
- 构建产物默认 `/assets/...` 绝对路径，部署到子路径需配置 `base`；React 打包体积大于原纯 JS 版本。

## 复盘

- 做得好：React 改造后，计数从「手动 `updateCount()` 同步」变成 `{text.length} / {MAX_LEN}` 的派生展示；结果渲染由 `result` 状态自动驱动；规则与动画模块原样复用，只调整调用位置；hash 路由不新增依赖且静态托管无需重写配置。
- 注意点：`ResultCard` 通过 `forwardRef` 暴露 DOM 给动画模块；`AboutPage` 需要主动移除 `.preload-anim`；动画播放安排在 `useEffect` 里，确保结果和 DOM 已渲染；`test.js` 导入路径和样式路径随目录迁移同步更新。
- 下一步建议：确认效果后提交并推送 Git；再在服务器 `git pull && npm ci && npm run build` 更新 8080；后续可按需引入正式路由库或历史记录功能。
