/* ============================================================
 * 文字心情判断 · 站点数据（src/site.js）
 * 页面上的静态文案、导航、示例与元信息统一从这里获取。
 * ============================================================ */

const site = {
  meta: {
    lang: 'zh-CN',
    title: '文字心情nice判断 · 纯前端小实验',
    description:
      '一个用 React、Vite 和原生 CSS 写成的文字心情判断小实验：输入一段文字，看看它透露出的情绪。',
    viewport: 'width=device-width, initial-scale=1',
  },

  nav: {
    ariaLabel: '页面导航',
    brand: '文字心情判断',
    links: [
      { route: '/', href: '#/', label: '首页' },
      { route: '/about', href: '#/about', label: '关于我们' },
    ],
  },

  footer:
    'React + Vite + ES 模块；卡片飞入动画通过 npm 本地依赖引入 anime.js，加载失败时自动退化为无动画，核心判断照常运行。开发运行 npm run dev，构建运行 npm run build。',

  home: {
    eyebrow: 'React + Vite · 纯前端小实验',
    title: '文字心情判断',
    subtitle:
      '输入一段文字，看看它透露出的心情。所有分析都在你的浏览器本地完成，不上传任何内容。',
    cardAriaLabel: '文字心情判断',

    input: {
      label: '你想分析的文字',
      placeholder: '写下一段话吧：今天发生了什么、此刻的心情、想吐槽的事……',
      maxLength: 500,
      emptyError: '请先输入一段文字，再点「开始判断」。',
      examplesAriaLabel: '示例文字',
      examplesLabel: '不知道写什么？试试：',
    },

    actions: {
      analyze: '开始判断',
      clear: '清空',
    },

    examples: [
      {
        key: 'happy',
        label: '开心',
        text: '今天终于把项目跑起来了，特别开心！感觉一切都很顺利，期待接下来的挑战。',
      },
      {
        key: 'sad',
        label: '难过',
        text: '准备了很久的比赛还是输了，心里有点难过，感觉挺失落的，唉。',
      },
      {
        key: 'angry',
        label: '生气',
        text: '明明不是我的问题，却一直被催，真的很烦！太气人了。',
      },
      {
        key: 'anxious',
        label: '焦虑',
        text: '明天就要面试了，我有点紧张，担心自己准备得不够好，晚上也睡不着。',
      },
      {
        key: 'calm',
        label: '平静',
        text: '今天下午在窗边看了一会儿书，喝了一杯茶，没什么特别的事。',
      },
    ],
  },

  about: {
    eyebrow: '关于我们',
    title: '关于文字心情判断',
    subtitle: '一个用来练习前端工程化的小项目：输入一段文字，看看它透露出的心情。',
    cardAriaLabel: '关于我们',

    sections: [
      {
        heading: '这是什么',
        paragraphs: [
          '「文字心情判断」最初是一个纯 HTML / CSS / JavaScript 的练手项目，现在已改造成 React + Vite 的单页应用。所有判断都在浏览器本地完成，不上传输入的文字。',
        ],
      },
      {
        heading: '能做什么',
        list: [
          '输入一段最多 500 字的中文，按本地词库与规则给出整体心情、情绪强度、情绪占比和命中线索；',
          '提供开心、难过、生气、焦虑、平静五个示例，点一下就能直接查看结果；',
          '用 React 组件与状态管理界面，用 hash 路由在首页和本页之间切换。',
        ],
      },
      {
        heading: '判断的边界',
        paragraphs: [
          '判断依据是词库匹配加简单规则（否定词、程度副词、感叹号和表情符号），不是真正理解语义，仅供娱乐与练习，不构成心理评估或专业建议。',
        ],
      },
      {
        heading: '技术栈',
        paragraphs: [
          'React 19、Vite、原生 CSS、ES 模块；卡片飞入动画通过 npm 本地依赖动态加载 anime.js v4；规则自测使用 Node，不依赖测试框架。',
        ],
      },
    ],

    source: {
      heading: '源码',
      prefix: '项目源码托管在 GitHub：',
      linkText: 'mmmmwen/testmood',
      href: 'https://github.com/mmmmwen/testmood',
      suffix: '。',
    },

    backLink: '← 回到文字心情判断',
  },

  result: {
    kicker: '整体心情',
    strengthLabel: '情绪强度',
    breakdownTitle: '情绪占比',
    cluesTitle: '命中的线索',
    emptyClues: '没有命中词',
    moreCluesPrefix: '还有',
    moreCluesSuffix: ' 条',
    clueTitlePrefix: '记为「',
    clueTitleMiddle: '」+',
    disclaimer:
      '判断依据是本地词库与简单规则（否定词、程度词、感叹号、表情符号），不是真正理解语义，仅供娱乐与练习。',
  },
};

export default site;
