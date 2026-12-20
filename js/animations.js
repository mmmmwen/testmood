/* ============================================================
 * 文字心情判断 · 动画模块（js/animations.js）
 * 通过 ES 模块动态导入 CDN 上的 anime.js v4，负责：
 * - 首屏：页头淡入 + 主卡片飞入
 * - 结果：结果卡片飞入 + 内部各块依次跟进
 *
 * 与旧版「全局 script 标签」相比，这里用 import() 加载 anime.js：
 * 失败时只让动画降级（跳过动画/退回 CSS 淡入），不会拖垮整个页面。
 * ============================================================ */

const ANIME_CDN = 'https://cdn.jsdelivr.net/npm/animejs@4.1.4/+esm';

let animePromise = null;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// 只加载一次 anime.js；动态 import() 让 CDN 失败也能被 try/catch 接住
function loadAnime() {
  if (!animePromise) {
    animePromise = import(ANIME_CDN).catch((error) => {
      console.warn('anime.js 未能从 CDN 加载，卡片动画降级：', error);
      return null;
    });
  }
  return animePromise;
}

// 首屏：页头淡入，主卡片从右侧飞入（带一点旋转和缩放回弹）。
// 动画库没加载或用户要求减少动态效果时直接显示，保证页面可用。
async function playEntranceAnimation() {
  const root = document.documentElement;
  if (prefersReducedMotion()) {
    root.classList.remove('preload-anim');
    return;
  }

  const anime = await loadAnime();
  if (!anime) {
    root.classList.remove('preload-anim');
    return;
  }
  // 等待 CDN 期间若兜底超时已把首屏显示出来，就不再重播飞入，避免“先显示又消失”
  if (!root.classList.contains('preload-anim')) {
    return;
  }

  try {
    const { animate } = anime;
    animate('.hero', {
      opacity: [0, 1],
      translateY: [18, 0],
      duration: 600,
      ease: 'outCubic',
    });
    animate('.card', {
      opacity: [0, 1],
      translateX: [110, 0],
      translateY: [36, 0],
      rotate: [5, 0],
      scale: [0.94, 1],
      duration: 900,
      delay: 120,
      ease: 'outQuart',
      onBegin: () => {
        root.classList.remove('preload-anim');
      },
    });
  } catch (error) {
    root.classList.remove('preload-anim');
    console.warn('首屏动画未能启动，已跳过：', error);
  } finally {
    // 兜底：动画回调没触发时也要把卡片显示出来
    window.setTimeout(() => root.classList.remove('preload-anim'), 400);
  }
}

// 没有 anime.js 或减少动态效果时的 CSS 淡入兜底
function playResultFallback(resultEl) {
  void resultEl.offsetWidth;
  resultEl.classList.add('is-fresh');
}

// 每次判断后：结果卡片飞入，内部各块再依次轻轻跟上。
async function playResultAnimation(resultEl) {
  resultEl.classList.remove('is-fresh');
  if (prefersReducedMotion()) {
    playResultFallback(resultEl);
    return;
  }

  const anime = await loadAnime();
  if (resultEl.hidden) {
    return;
  }
  if (!anime) {
    playResultFallback(resultEl);
    return;
  }

  try {
    const { animate } = anime;
    animate(resultEl, {
      opacity: [0, 1],
      translateX: [80, 0],
      translateY: [36, 0],
      rotate: [2.5, 0],
      scale: [0.96, 1],
      duration: 750,
      ease: 'outQuart',
    });

    const blocks = resultEl.querySelectorAll(
      '.result-head, .mood-summary, .breakdown, .clues, .disclaimer'
    );
    blocks.forEach((block, index) => {
      animate(block, {
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 480,
        delay: 180 + index * 70,
        ease: 'outCubic',
      });
    });
  } catch (error) {
    playResultFallback(resultEl);
    console.warn('结果卡片动画未能启动，已退回淡入：', error);
  }
}

export { playEntranceAnimation, playResultAnimation };
