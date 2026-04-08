/* ===== 获客方式 ===== */
const METHODS = [
  { id:'referral', emoji:'🤝', label:'老客户转介绍',        sub:'靠口碑，客户介绍客户',     era:'传统' },
  { id:'walk_in', emoji:'🚶', label:'自然进店 / 等客上门',  sub:'没有主动推广',            era:'传统' },
  { id:'leaflet', emoji:'📄', label:'发传单 / 地推',        sub:'线下扫街、发卡片',        era:'传统' },
  { id:'groupbuy',emoji:'🏷️', label:'美团 / 团购平台',     sub:'靠平台引流',              era:'过渡' },
  { id:'moments', emoji:'📱', label:'发朋友圈',             sub:'每天发产品图、客户反馈',    era:'过渡' },
  { id:'douyin',  emoji:'🎵', label:'拍短视频 / 直播',      sub:'抖音、快手、视频号',       era:'当前' },
  { id:'ads',     emoji:'📢', label:'投过广告',             sub:'投过信息流、搜索广告等',    era:'当前' },
  { id:'content', emoji:'✍️', label:'内容运营 / 私域',      sub:'公众号、社群、小红书等',    era:'当前' },
];

let selected = new Set();

/* ===== 初始化 ===== */
document.addEventListener('DOMContentLoaded', () => {
  renderItems();
  setQuota();
  setSocial();
  document.getElementById('checkSubmit').addEventListener('click', handleSubmit);
});

/* ===== 渲染选项 ===== */
function renderItems() {
  const list = document.getElementById('checkList');
  list.innerHTML = METHODS.map(m => `
    <div class="check-item" data-id="${m.id}">
      <span class="item-emoji">${m.emoji}</span>
      <div class="item-body">
        <span class="item-label">${m.label}</span>
        <span class="item-sub">${m.sub}</span>
      </div>
      <span class="item-check"></span>
    </div>
  `).join('');

  list.addEventListener('click', e => {
    const item = e.target.closest('.check-item');
    if (!item) return;
    toggleItem(item);
  });
}

/* ===== 切换选中 ===== */
function toggleItem(el) {
  const id = el.dataset.id;
  if (selected.has(id)) {
    selected.delete(id);
    el.classList.remove('selected');
  } else {
    selected.add(id);
    el.classList.add('selected');
  }
  const btn = document.getElementById('checkSubmit');
  btn.disabled = selected.size === 0;
}

/* ===== 提交 ===== */
function handleSubmit() {
  if (selected.size === 0) return;

  // 禁用按钮防重复
  const btn = document.getElementById('checkSubmit');
  btn.disabled = true;
  btn.textContent = '分析中...';

  // 锁定选项
  document.querySelectorAll('.check-item').forEach(el => {
    el.style.pointerEvents = 'none';
  });

  // 短暂延迟后显示结果（模拟分析感，但不搞 loading 动画）
  setTimeout(() => {
    btn.style.display = 'none';
    showResult();
  }, 600);
}

/* ===== 显示结果 ===== */
function showResult() {
  const methods = METHODS.filter(m => selected.has(m.id));
  const oldCount = methods.filter(m => m.era === '传统').length;
  const transCount = methods.filter(m => m.era === '过渡').length;
  const newCount = methods.filter(m => m.era === '当前').length;

  // ① 翻转卡
  const flipIcon = document.getElementById('flipIcon');
  const flipTitle = document.getElementById('flipTitle');
  const flipDesc = document.getElementById('flipDesc');

  if (oldCount + transCount > newCount) {
    flipIcon.textContent = '📋';
    flipTitle.textContent = `你选的 ${selected.size} 种方式，放在几年前都是主流`;
    flipDesc.textContent = '这些方式本身没毛病。但现在的情况是：客户每天刷短视频 2 小时，刷朋友圈 40 分钟，路过你店门口可能 10 秒都不到——注意力在哪，生意就在哪。';
  } else if (newCount > 0 && oldCount > 0) {
    flipIcon.textContent = '💡';
    flipTitle.textContent = `你选了 ${selected.size} 种方式，已经在转型路上了`;
    flipDesc.textContent = '能看出来你在主动尝试新方式，这已经比大部分同行快一步了。接下来关键是怎么把新旧方式串起来——比如短视频引流到私域，再用老客户转介绍放大，效果能翻倍。';
  } else {
    flipIcon.textContent = '👍';
    flipTitle.textContent = `你选了 ${selected.size} 种方式，思路很清晰`;
    flipDesc.textContent = '你已经在用当前主流的获客方式了，方向没问题。同行里做到头部的，往往不是方式多，而是在一两个渠道上打得足够深。';
  }

  // ② 趋势覆盖度
  let coverage = 0;
  if (selected.has('douyin')) coverage++;
  if (selected.has('content')) coverage++;
  if (selected.has('ads')) coverage++;
  document.getElementById('coverageScore').textContent = `${coverage}/3`;

  // 覆盖度颜色
  const scoreEl = document.getElementById('coverageScore');
  if (coverage === 0) scoreEl.style.color = '#EF4444';
  else if (coverage <= 1) scoreEl.style.color = '#F59E0B';
  else if (coverage === 2) scoreEl.style.color = '#4F46E5';
  else scoreEl.style.color = '#10B981';

  // ③ 差距提示卡
  const gapText = document.getElementById('gapText');
  if (coverage === 0) {
    gapText.textContent = '你现在用的方式都是经过验证的，只是这两年客户的注意力转移了。看看同行正在往哪个方向走，也许能找到新的突破口 👇';
  } else if (coverage === 1) {
    gapText.textContent = '你已经迈出第一步了，同行里做得好的通常是 2-3 种方式组合着来。看看他们具体怎么搭配的 👇';
  } else if (coverage === 2) {
    gapText.textContent = '覆盖面已经不错了，接下来更关键的是组合方式和投入节奏。看看同行 TOP 的打法有什么不一样 👇';
  } else {
    gapText.textContent = '三种趋势你都在做了，和 TOP 商家的差别往往在执行细节和资源分配上。看看还能怎么优化 👇';
    document.getElementById('gapCard').style.background = '#F0FDF4';
    document.getElementById('gapCard').style.borderColor = '#BBF7D0';
    gapText.style.color = '#166534';
  }

  // 显示结果区
  const section = document.getElementById('resultSection');
  section.style.display = 'block';

  // 趋势条动画
  document.querySelectorAll('.bar-fill').forEach(bar => {
    const w = bar.style.width;
    bar.style.width = '0';
    setTimeout(() => { bar.style.width = w; }, 100);
  });

  // 平滑滚动到结果
  setTimeout(() => {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

/* ===== 名额 ===== */
function setQuota() {
  document.getElementById('quota').textContent = 15 + Math.floor(Math.random() * 20);
}

/* ===== 社会证明 ===== */
function setSocial() {
  const num = 2000 + Math.floor(Math.random() * 2000);
  document.getElementById('socialText').textContent = `${num.toLocaleString()} 位商家已领取`;
}
