// 简单的规则自测：在这个目录下运行 `node test.js`（或 `npm test`）
// 它直接调用 src/mood.js 里的 analyzeMood，不需要安装任何依赖。
// 因为 package.json 设置了 "type": "module"，Node 会把项目里的 .js 当作 ES 模块。

import { analyzeMood } from './src/mood.js';

const cases = [
  { name: '开心示例', text: '今天终于把项目跑起来了，特别开心！感觉一切都很顺利，期待接下来的挑战。', expect: 'happy' },
  { name: '难过示例', text: '准备了很久的比赛还是输了，心里有点难过，感觉挺失落的，唉。', expect: 'sad' },
  { name: '生气示例', text: '明明不是我的问题，却一直被催，真的很烦！太气人了。', expect: 'angry' },
  { name: '焦虑示例', text: '明天就要面试了，我有点紧张，担心自己准备得不够好，晚上也睡不着。', expect: 'anxious' },
  { name: '平静示例', text: '今天下午在窗边看了一会儿书，喝了一杯茶，没什么特别的事。', expect: 'calm' },
  { name: '否定词：不开心', text: '我今天很不开心。', expect: 'sad' },
  { name: '否定词：不紧张', text: '上台前我一点也不紧张。', expect: 'calm' },
  { name: '别人很开心（别字不当作否定）', text: '别人很开心，我也替他们高兴。', expect: 'happy' },
  { name: '表情符号', text: '终于结束了，😭', expect: 'sad' },
  { name: '只有感叹号', text: '！！！', expect: 'calm' },
  { name: '空字符串', text: '   ', expect: 'calm' },
  { name: '心碎想哭', text: '心碎了，想哭……', expect: 'sad' },
  { name: '气死受不了', text: '气死我了，真让人受不了！', expect: 'angry' },
  { name: '来不及好怕', text: '怎么办，快来不及了，好怕搞砸。', expect: 'anxious' },
];

let failed = 0;
for (const item of cases) {
  const result = analyzeMood(item.text);
  const pass = result.mood === item.expect;
  if (!pass) {
    failed++;
  }
  console.log(
    `${pass ? '✓' : '✗'} ${item.name} → 期望 ${item.expect}，实际 ${result.mood}（强度 ${result.strength}%）`
  );
}

if (failed > 0) {
  console.error(`\n${failed} 个用例未通过`);
  process.exit(1);
}

console.log(`\n全部 ${cases.length} 个用例通过`);
