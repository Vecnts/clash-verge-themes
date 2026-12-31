const THEMES = [
  {
    name: '奶油棕 · 鼠尾草背景',
    desc: '淡鼠尾草绿底色配奶油棕主色，选中态用加粗文字而不是色块。',
    colors: { background: '#eef1ea', surface: '#fbfaf6', primary: '#9a6b3f', text: '#3d3428' },
  },
  {
    name: '暖米雾紫',
    desc: '暖米色底配雾紫主色，柔和、低对比，适合长时间看日志。',
    colors: { background: '#f3efe9', surface: '#fdfbf8', primary: '#8b7bb8', text: '#3a3542' },
  },
  {
    name: '雾蓝灰',
    desc: '冷灰蓝底色配钢蓝主色，偏理性、信息密度高时也不吵。',
    colors: { background: '#eceff2', surface: '#f8fafc', primary: '#5b7a99', text: '#2f3842' },
  },
  {
    name: '燕麦奶咖',
    desc: '燕麦色底配奶咖棕，整体偏暖，和深色侧边栏也搭。',
    colors: { background: '#f1eadd', surface: '#fcf9f3', primary: '#a67c52', text: '#40362a' },
  },
];

function cssVars(theme) {
  const lines = Object.entries(theme.colors).map(([k, v]) => `  --${k}: ${v};`);
  return `:root {\n${lines.join('\n')}\n}`;
}

async function copy(text, btn, doneText) {
  try {
    await navigator.clipboard.writeText(text);
    if (btn) {
      const old = btn.textContent;
      btn.textContent = doneText;
      setTimeout(() => (btn.textContent = old), 1400);
    }
  } catch {
    prompt('复制失败，手动复制：', text);
  }
}

const main = document.getElementById('themes');
for (const theme of THEMES) {
  const card = document.createElement('section');
  card.className = 'theme';
  card.innerHTML = `<h2>${theme.name}</h2><p class="desc">${theme.desc}</p>`;
  const sw = document.createElement('div');
  sw.className = 'swatches';
  for (const [key, value] of Object.entries(theme.colors)) {
    const el = document.createElement('div');
    el.className = 'swatch';
    el.style.background = value;
    el.title = `${key}: ${value}（点击复制）`;
    el.innerHTML = `<span>${value}</span>`;
    el.addEventListener('click', () => copy(value));
    sw.appendChild(el);
  }
  card.appendChild(sw);
  const btn = document.createElement('button');
  btn.textContent = '复制 CSS 变量';
  btn.addEventListener('click', () => copy(cssVars(theme), btn, '已复制 ✓'));
  card.appendChild(btn);
  main.appendChild(card);
}
