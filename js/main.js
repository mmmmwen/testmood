/* ============================================================
 * 文字心情判断 · 页面入口模块（js/main.js）
 * 负责读取输入、调用规则、渲染结果、绑定事件，并调用动画模块。
 * 由 index.html 通过 <script type="module" src="js/main.js"> 引入。
 * ============================================================ */

import { MOOD_INFO, MOOD_ORDER, analyzeMood } from './mood.js';
import { EXAMPLES } from './examples.js';
import { playEntranceAnimation, playResultAnimation } from './animations.js';

function initPage() {
  const textarea = document.getElementById('mood-input');
  const analyzeBtn = document.getElementById('analyze-btn');
  const clearBtn = document.getElementById('clear-btn');
  const countEl = document.getElementById('mood-count');
  const errorEl = document.getElementById('mood-error');
  const resultEl = document.getElementById('result');
  const emojiEl = document.getElementById('mood-emoji');
  const labelEl = document.getElementById('mood-label');
  const strengthEl = document.getElementById('mood-strength');
  const summaryEl = document.getElementById('mood-summary');
  const barsEl = document.getElementById('mood-bars');
  const cluesEl = document.getElementById('mood-clues');
  const exampleBtns = document.querySelectorAll('.example-btn');
  const maxLen = Number(textarea.getAttribute('maxlength')) || 500;

  function updateCount() {
    countEl.textContent = `${textarea.value.length} / ${maxLen}`;
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function clearError() {
    errorEl.textContent = '';
    errorEl.hidden = true;
  }

  function renderResult(result) {
    resultEl.hidden = false;
    resultEl.className = 'result mood-' + result.mood;
    emojiEl.textContent = result.info.emoji;
    labelEl.textContent = result.info.label;
    strengthEl.textContent = result.strength + '%';
    summaryEl.textContent = result.summary;

    // 情绪占比条
    barsEl.innerHTML = '';
    MOOD_ORDER.forEach((key) => {
      const pct = result.shares[key];
      const row = document.createElement('li');
      row.className = 'bar-row mood-' + key;

      const label = document.createElement('span');
      label.className = 'bar-label';
      label.textContent = MOOD_INFO[key].label;

      const track = document.createElement('div');
      track.className = 'bar-track';
      const fill = document.createElement('div');
      fill.className = 'bar-fill';
      fill.style.width = '0%';
      track.appendChild(fill);

      const value = document.createElement('span');
      value.className = 'bar-value';
      value.textContent = pct + '%';

      row.appendChild(label);
      row.appendChild(track);
      row.appendChild(value);
      barsEl.appendChild(row);

      // 下一帧再设置宽度，进度条就会从 0 长到目标比例
      requestAnimationFrame(() => {
        fill.style.width = pct + '%';
      });
    });

    // 命中的线索
    cluesEl.innerHTML = '';
    if (result.clues.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'clue clue-empty';
      empty.textContent = '没有命中词';
      cluesEl.appendChild(empty);
    } else {
      result.clues.slice(0, 12).forEach((clue) => {
        const item = document.createElement('li');
        item.className = 'clue mood-' + clue.mood;
        item.textContent = clue.negated
          ? `${clue.negWord} + ${clue.word} → ${MOOD_INFO[clue.mood].label}`
          : clue.word;
        item.title = `记为「${MOOD_INFO[clue.mood].label}」+${clue.weight.toFixed(2)}`;
        cluesEl.appendChild(item);
      });
      if (result.clues.length > 12) {
        const more = document.createElement('li');
        more.className = 'clue clue-empty';
        more.textContent = `还有 ${result.clues.length - 12} 条`;
        cluesEl.appendChild(more);
      }
    }

    // 每次判断都让结果卡片重新飞入
    playResultAnimation(resultEl);
  }

  function runAnalyze() {
    const raw = textarea.value.trim();
    if (!raw) {
      showError('请先输入一段文字，再点「开始判断」。');
      resultEl.hidden = true;
      textarea.focus();
      return;
    }
    clearError();
    renderResult(analyzeMood(raw));
  }

  textarea.addEventListener('input', () => {
    updateCount();
    if (!errorEl.hidden) {
      clearError();
    }
  });

  textarea.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      runAnalyze();
    }
  });

  analyzeBtn.addEventListener('click', runAnalyze);

  clearBtn.addEventListener('click', () => {
    textarea.value = '';
    updateCount();
    clearError();
    resultEl.hidden = true;
    textarea.focus();
  });

  exampleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-example');
      if (!EXAMPLES[key]) {
        return;
      }
      textarea.value = EXAMPLES[key];
      updateCount();
      runAnalyze();
    });
  });

  updateCount();
  playEntranceAnimation();
}

// 浏览器里：模块脚本默认延迟执行，此时页面元素已经解析完成
if (typeof document !== 'undefined') {
  initPage();
}
