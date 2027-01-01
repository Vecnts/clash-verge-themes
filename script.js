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

const COLOR_LABELS = { background: '背景', surface: '卡片', primary: '主色', text: '正文' };

function cssVars(theme) {
  const lines = Object.entries(theme.colors).map(([k, v]) => `  --${k}: ${v};`);
  return `/* ${theme.name} */\n:root {\n${lines.join('\n')}\n}`;
}

function relativeLuminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const [hi, lo] = [relativeLuminance(hexA), relativeLuminance(hexB)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

const toast = document.getElementById('toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

async function copy(text, doneMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(doneMessage);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    showToast(doneMessage);
  }
}

function downloadCss(theme) {
  const blob = new Blob([cssVars(theme) + '\n'], { type: 'text/css' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${theme.name.replace(/[ ·]/g, '-')}.css`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast(`已下载「${theme.name}」CSS`);
}

function applyToPage(theme) {
  const root = document.documentElement.style;
  root.setProperty('--page-bg', theme.colors.background);
  root.setProperty('--page-surface', theme.colors.surface);
  root.setProperty('--page-primary', theme.colors.primary);
  root.setProperty('--page-text', theme.colors.text);
  showToast(`本页已应用「${theme.name}」`);
}

function mockPreview(theme) {
  const { background, surface, primary, text } = theme.colors;
  const mock = document.createElement('div');
  mock.className = 'mock';
  mock.style.background = background;
  mock.style.color = text;
  mock.innerHTML = `
    <div class="mock-side">
      <span>首页</span>
      <span class="mock-active" style="color:${primary}">代理</span>
      <span>规则</span>
      <span>设置</span>
    </div>
    <div class="mock-main">
      <div class="mock-node" style="background:${surface}">
        <b style="color:${primary}">节点 A</b><span class="mock-delay" style="color:${primary}">42 ms</span>
      </div>
      <div class="mock-node" style="background:${surface}">
        <span>节点 B</span><span class="mock-delay">128 ms</span>
      </div>
      <button type="button" class="mock-btn" style="background:${primary}">启用代理</button>
    </div>`;
  return mock;
}

const main = document.getElementById('themes');
for (const theme of THEMES) {
  const card = document.createElement('section');
  card.className = 'theme';

  const title = document.createElement('h2');
  title.textContent = theme.name;
  const desc = document.createElement('p');
  desc.className = 'desc';
  desc.textContent = theme.desc;
  card.append(title, desc, mockPreview(theme));

  const swatches = document.createElement('div');
  swatches.className = 'swatches';
  for (const [key, value] of Object.entries(theme.colors)) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'swatch';
    el.style.background = value;
    el.title = `${COLOR_LABELS[key] || key} ${value}（点击复制）`;
    el.setAttribute('aria-label', `复制${COLOR_LABELS[key] || key}色值 ${value}`);
    el.innerHTML = `<span>${value}</span>`;
    el.addEventListener('click', () => copy(value, `已复制 ${value}`));
    swatches.appendChild(el);
  }
  card.appendChild(swatches);

  const textRatio = contrastRatio(theme.colors.text, theme.colors.background);
  const primaryRatio = contrastRatio(theme.colors.primary, theme.colors.background);
  const meta = document.createElement('p');
  meta.className = 'meta';
  meta.textContent = `对比度：正文/背景 ${textRatio.toFixed(2)}${textRatio >= 4.5 ? '（达标）' : '（偏低）'} · 主色/背景 ${primaryRatio.toFixed(2)}`;
  card.appendChild(meta);

  const actions = document.createElement('div');
  actions.className = 'actions';
  const buttons = [
    ['复制 CSS 变量', () => copy(cssVars(theme), `已复制「${theme.name}」CSS 变量`)],
    ['下载 CSS', () => downloadCss(theme)],
    ['应用到本页', () => applyToPage(theme)],
  ];
  for (const [label, handler] of buttons) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.addEventListener('click', handler);
    actions.appendChild(btn);
  }
  card.appendChild(actions);
  main.appendChild(card);
}
