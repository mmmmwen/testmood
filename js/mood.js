/* ============================================================
 * 文字心情判断 · 情绪判断规则模块（js/mood.js）
 * 纯逻辑模块，不操作页面；对外导出 analyzeMood、MOOD_INFO、MOOD_ORDER。
 *
 * 判断思路（词库 + 规则打分）：
 * 1. 在文字里找情绪词和表情符号，每个线索给对应心情加分；
 * 2. 词前面出现「不、没、没有……」等否定词时，心情方向反过来；
 * 3. 词前面出现「很、非常、有点……」等程度词时，加分变大或变小；
 * 4. 感叹号会加强当前最强的情绪；
 * 5. 得分最高的情绪就是主要心情；情绪线索太少则判为「平静」。
 *
 * 注意：这只是规则演示，并不等于真正理解语义。
 * ============================================================ */

// 五种心情的展示信息（key 是内部代号）
const MOOD_INFO = {
  happy: { label: '开心', emoji: '😄' },
  sad: { label: '难过', emoji: '😢' },
  angry: { label: '生气', emoji: '😠' },
  anxious: { label: '焦虑', emoji: '😰' },
  calm: { label: '平静', emoji: '😌' },
};

// 页面中「情绪占比」的展示顺序
const MOOD_ORDER = ['happy', 'sad', 'angry', 'anxious', 'calm'];

// 情绪词库：[词语, 对应心情, 基础分]
const LEXICON = [
  // —— 开心 ——
  ['开心', 'happy', 1.2],
  ['高兴', 'happy', 1.2],
  ['快乐', 'happy', 1.2],
  ['愉快', 'happy', 1.0],
  ['兴奋', 'happy', 1.2],
  ['幸福', 'happy', 1.3],
  ['满意', 'happy', 1.0],
  ['满足', 'happy', 1.0],
  ['期待', 'happy', 0.9],
  ['喜欢', 'happy', 0.9],
  ['喜爱', 'happy', 1.0],
  ['热爱', 'happy', 1.1],
  ['可爱', 'happy', 0.8],
  ['爱', 'happy', 0.5],
  ['太棒', 'happy', 1.3],
  ['真棒', 'happy', 1.2],
  ['很棒', 'happy', 1.1],
  ['棒', 'happy', 0.8],
  ['赞', 'happy', 0.8],
  ['美好', 'happy', 1.0],
  ['顺利', 'happy', 0.9],
  ['成功', 'happy', 0.9],
  ['惊喜', 'happy', 1.2],
  ['感动', 'happy', 0.9],
  ['温暖', 'happy', 0.9],
  ['轻松', 'happy', 0.8],
  ['舒服', 'happy', 0.8],
  ['不错', 'happy', 0.8],
  ['哈哈', 'happy', 0.9],
  ['嘿嘿', 'happy', 0.8],
  ['嘻嘻', 'happy', 0.8],
  ['好耶', 'happy', 1.1],
  ['心情好', 'happy', 1.1],
  ['笑死', 'happy', 0.9],
  ['开森', 'happy', 1.0],

  // —— 难过 ——
  ['难过', 'sad', 1.2],
  ['伤心', 'sad', 1.3],
  ['悲伤', 'sad', 1.3],
  ['失落', 'sad', 1.0],
  ['委屈', 'sad', 1.1],
  ['孤独', 'sad', 1.1],
  ['孤单', 'sad', 1.0],
  ['绝望', 'sad', 1.6],
  ['心碎', 'sad', 1.4],
  ['想哭', 'sad', 1.3],
  ['哭了', 'sad', 1.1],
  ['哭', 'sad', 0.9],
  ['遗憾', 'sad', 1.0],
  ['后悔', 'sad', 1.0],
  ['沮丧', 'sad', 1.2],
  ['消沉', 'sad', 1.1],
  ['低落', 'sad', 1.0],
  ['痛苦', 'sad', 1.4],
  ['难受', 'sad', 1.1],
  ['郁闷', 'sad', 1.0],
  ['唉', 'sad', 0.8],
  ['失望', 'sad', 1.2],
  ['思念', 'sad', 0.8],
  ['舍不得', 'sad', 0.9],
  ['心酸', 'sad', 1.1],
  ['崩溃', 'sad', 1.4],
  ['破防', 'sad', 1.0],
  ['心疼', 'sad', 0.9],
  ['无助', 'sad', 1.0],
  ['迷茫', 'sad', 0.8],
  ['心累', 'sad', 1.0],
  ['好累', 'sad', 1.0],
  ['累了', 'sad', 0.8],
  ['累死', 'sad', 1.2],
  ['输了', 'sad', 0.7],
  ['无聊', 'sad', 0.6],

  // —— 生气 ——
  ['生气', 'angry', 1.2],
  ['愤怒', 'angry', 1.5],
  ['恼火', 'angry', 1.3],
  ['烦躁', 'angry', 1.1],
  ['烦死了', 'angry', 1.3],
  ['好烦', 'angry', 1.1],
  ['很烦', 'angry', 1.1],
  ['真烦', 'angry', 1.1],
  ['心烦', 'angry', 1.0],
  ['烦人', 'angry', 1.0],
  ['讨厌', 'angry', 1.1],
  ['可恶', 'angry', 1.1],
  ['气死', 'angry', 1.4],
  ['气人', 'angry', 1.1],
  ['火大', 'angry', 1.3],
  ['抓狂', 'angry', 1.3],
  ['受不了', 'angry', 1.1],
  ['无语', 'angry', 0.9],
  ['忍无可忍', 'angry', 1.5],
  ['恨', 'angry', 1.2],
  ['凭什么', 'angry', 0.9],
  ['恶心', 'angry', 1.1],
  ['滚', 'angry', 1.2],
  ['有病', 'angry', 1.0],
  ['过分', 'angry', 0.9],
  ['欺负', 'angry', 1.0],

  // —— 焦虑 ——
  ['焦虑', 'anxious', 1.3],
  ['紧张', 'anxious', 1.1],
  ['担心', 'anxious', 1.0],
  ['害怕', 'anxious', 1.1],
  ['好怕', 'anxious', 1.1],
  ['恐惧', 'anxious', 1.3],
  ['不安', 'anxious', 1.0],
  ['压力', 'anxious', 0.9],
  ['慌', 'anxious', 0.9],
  ['着急', 'anxious', 1.0],
  ['忐忑', 'anxious', 1.1],
  ['失眠', 'anxious', 1.0],
  ['心慌', 'anxious', 1.1],
  ['怎么办', 'anxious', 0.8],
  ['来不及', 'anxious', 1.0],
  ['忧虑', 'anxious', 1.1],
  ['纠结', 'anxious', 0.8],
  ['睡不着', 'anxious', 1.0],
  ['头疼', 'anxious', 0.8],
  ['发愁', 'anxious', 1.0],
  ['考砸', 'anxious', 1.1],
  ['完蛋', 'anxious', 1.1],
  ['手抖', 'anxious', 0.8],

  // —— 平静 ——
  ['平静', 'calm', 1.0],
  ['安静', 'calm', 0.8],
  ['放松', 'calm', 1.0],
  ['淡定', 'calm', 0.9],
  ['如常', 'calm', 0.7],
  ['还好', 'calm', 0.7],
  ['一般', 'calm', 0.5],
  ['普通', 'calm', 0.4],
  ['没事', 'calm', 0.6],
  ['随缘', 'calm', 0.7],
  ['平平淡淡', 'calm', 0.8],
  ['岁月静好', 'calm', 1.0],
  ['安稳', 'calm', 0.9],
  ['稳定', 'calm', 0.6],
];

// 表情符号词库：[表情, 对应心情, 基础分]
const EMOJI_LEXICON = [
  ['😄', 'happy', 1.1],
  ['😊', 'happy', 1.0],
  ['😁', 'happy', 1.1],
  ['😃', 'happy', 1.0],
  ['😀', 'happy', 0.9],
  ['🥰', 'happy', 1.2],
  ['😍', 'happy', 1.2],
  ['🤗', 'happy', 1.1],
  ['😆', 'happy', 1.0],
  ['😂', 'happy', 1.0],
  ['❤', 'happy', 1.0],
  ['🎉', 'happy', 1.0],
  ['😢', 'sad', 1.1],
  ['😭', 'sad', 1.2],
  ['😞', 'sad', 1.1],
  ['😔', 'sad', 1.1],
  ['🥺', 'sad', 1.0],
  ['☹', 'sad', 0.9],
  ['😿', 'sad', 1.0],
  ['😡', 'angry', 1.2],
  ['😠', 'angry', 1.1],
  ['🤬', 'angry', 1.4],
  ['😤', 'angry', 1.0],
  ['😰', 'anxious', 1.1],
  ['😨', 'anxious', 1.1],
  ['😱', 'anxious', 1.2],
  ['😟', 'anxious', 1.0],
  ['😥', 'anxious', 1.0],
  ['😓', 'anxious', 0.9],
  ['😌', 'calm', 1.0],
  ['😐', 'calm', 0.8],
  ['😶', 'calm', 0.8],
  ['🙂', 'calm', 0.6],
];

// 否定词：出现在情绪词前面时，把情绪方向反过来
const NEGATIONS = ['并不是', '不怎么', '没有', '不是', '并不', '不太', '不要', '不会', '不', '没'].sort(
  (a, b) => b.length - a.length
);

// 程度词：[词语, 倍数]
const STRONG_ADVERBS = [
  ['非常', 1.6],
  ['特别', 1.6],
  ['超级', 1.6],
  ['极其', 1.7],
  ['十分', 1.5],
  ['真的', 1.3],
  ['实在', 1.4],
  ['格外', 1.5],
  ['相当', 1.4],
  ['太', 1.5],
  ['很', 1.4],
  ['好', 1.3],
  ['超', 1.5],
  ['真', 1.3],
  ['巨', 1.5],
  ['贼', 1.4],
].sort((a, b) => b[0].length - a[0].length);

const WEAK_ADVERBS = [
  ['一点点', 0.5],
  ['有点', 0.6],
  ['有些', 0.6],
  ['稍微', 0.5],
  ['略微', 0.5],
  ['一点', 0.6],
  ['还算', 0.7],
  ['挺', 1.1],
].sort((a, b) => b[0].length - a[0].length);

// 否定之后，情绪转向哪一种
const OPPOSITE = {
  happy: 'sad',
  sad: 'calm',
  angry: 'calm',
  anxious: 'calm',
  calm: 'anxious',
};

// 长词优先匹配，避免「不开心」里只认出「开心」之类的顺序问题
const LEXICON_SORTED = LEXICON.slice().sort((a, b) => b[0].length - a[0].length);
const EMOJI_SORTED = EMOJI_LEXICON.slice().sort((a, b) => b[0].length - a[0].length);

// 取命中词前面的一小段文字，用来找否定词和程度词
function getContext(text, index) {
  let ctx = text.slice(Math.max(0, index - 4), index);
  const punctuation = /[，。！？；、,.!?;\n\r]/g;
  let lastCut = -1;
  let match;
  while ((match = punctuation.exec(ctx)) !== null) {
    lastCut = match.index;
  }
  if (lastCut >= 0) {
    ctx = ctx.slice(lastCut + 1);
  }
  return ctx.replace(/\s+/g, '');
}

// 在上下文里找列表中的词（列表已按长度从长到短排好）
function findInContext(ctx, list) {
  for (const item of list) {
    const word = typeof item === 'string' ? item : item[0];
    if (ctx.includes(word)) {
      return item;
    }
  }
  return null;
}

// 程度词倍数；没有程度词就是 1
function findAdverbMultiplier(ctx) {
  const strong = findInContext(ctx, STRONG_ADVERBS);
  if (strong) {
    return strong[1];
  }
  const weak = findInContext(ctx, WEAK_ADVERBS);
  if (weak) {
    return weak[1];
  }
  return 1;
}

/**
 * 分析一段文字的心情。
 * @param {string} input 用户输入的文字
 * @returns {object} 判断结果：心情、分数、占比、强度、命中线索和说明
 */
function analyzeMood(input) {
  const text = String(input == null ? '' : input);
  const used = new Array(text.length).fill(false);
  const scores = { happy: 0, sad: 0, angry: 0, anxious: 0, calm: 0 };
  const clues = [];

  function record(word, originalMood, baseWeight, negated, index, negWord) {
    const mood = negated ? OPPOSITE[originalMood] : originalMood;
    const weight = negated ? baseWeight * 0.8 : baseWeight;
    scores[mood] += weight;
    clues.push({ word, mood, originalMood, weight, negated, index, negWord: negWord || '' });
  }

  function scan(entries, isEmoji) {
    for (const entry of entries) {
      const word = entry[0];
      const mood = entry[1];
      const baseWeight = entry[2];
      let from = 0;

      while (from <= text.length - word.length) {
        const idx = text.indexOf(word, from);
        if (idx === -1) {
          break;
        }
        from = idx + 1;

        // 这个位置已经被更长的词占用了，就跳过，避免重复计分
        let occupied = false;
        for (let k = idx; k < idx + word.length; k++) {
          if (used[k]) {
            occupied = true;
            break;
          }
        }
        if (occupied) {
          continue;
        }
        for (let k = idx; k < idx + word.length; k++) {
          used[k] = true;
        }

        let weight = baseWeight;
        let negated = false;
        let negWord = '';

        if (!isEmoji) {
          const ctx = getContext(text, idx);
          const neg = findInContext(ctx, NEGATIONS);
          negated = Boolean(neg);
          negWord = neg || '';
          weight *= findAdverbMultiplier(ctx);
        }

        record(word, mood, weight, negated, idx, negWord);
      }
    }
  }

  scan(LEXICON_SORTED, false);
  scan(EMOJI_SORTED, true);

  const EMOTION_KEYS = ['happy', 'sad', 'angry', 'anxious'];
  const sumOf = (keys) => keys.reduce((total, key) => total + scores[key], 0);
  const topOf = (keys) => keys.reduce((best, key) => (scores[key] > scores[best] ? key : best), keys[0]);

  // 感叹号加强当前最强的情绪
  const exclaimCount = (text.match(/[!！]/g) || []).length;
  let exclaimBoosted = false;
  if (exclaimCount > 0 && sumOf(EMOTION_KEYS) > 0) {
    const topEmotion = topOf(EMOTION_KEYS);
    scores[topEmotion] += Math.min(3, exclaimCount) * 0.35;
    exclaimBoosted = true;
  }

  const emotionalScore = sumOf(EMOTION_KEYS);
  const topEmotion = topOf(EMOTION_KEYS);
  let mood = 'calm';
  if (emotionalScore >= 0.6 && scores[topEmotion] >= scores.calm) {
    mood = topEmotion;
  }

  const totalScore = emotionalScore + scores.calm;
  const shares = {};
  MOOD_ORDER.forEach((key) => {
    if (totalScore > 0) {
      shares[key] = Math.round((scores[key] / totalScore) * 100);
    } else {
      shares[key] = key === 'calm' ? 100 : 0;
    }
  });

  // 情绪强度：线索越多、分数越高，强度越接近 100%
  const strength = totalScore > 0 ? Math.round(100 * (1 - Math.exp(-totalScore / 2))) : 0;

  const sortedClues = clues.slice().sort((a, b) => a.index - b.index);
  const descriptions = {
    happy: '整体读起来是开心、积极的语气。',
    sad: '整体读起来带着难过或失落的情绪。',
    angry: '整体读起来有明显的不满和火气。',
    anxious: '整体读起来透着紧张、担心或不安。',
    calm: '整体读起来比较平稳，没有强烈的情绪起伏。',
  };

  const parts = [descriptions[mood]];
  if (sortedClues.length === 0) {
    parts.push('没有发现明显的情绪词或表情符号。');
  } else {
    const examples = sortedClues.slice(0, 3).map((clue) =>
      clue.negated
        ? `“${clue.negWord}${clue.word}”（被否定，改记为${MOOD_INFO[clue.mood].label}）`
        : `“${clue.word}”`
    );
    parts.push(`找到 ${sortedClues.length} 条情绪线索，比如 ${examples.join('、')}${sortedClues.length > 3 ? ' 等' : ''}。`);
    if (exclaimBoosted) {
      parts.push('感叹号让情绪更强了一些。');
    }
  }

  return {
    mood,
    info: MOOD_INFO[mood],
    scores,
    shares,
    strength,
    clues: sortedClues,
    summary: parts.join(''),
    negatedCount: sortedClues.filter((clue) => clue.negated).length,
  };
}

export { analyzeMood, MOOD_INFO, MOOD_ORDER };
