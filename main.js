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
  setSocial();
  const submitBtn = document.getElementById('checkSubmit');
  submitBtn.addEventListener('click', handleSubmit);
  submitBtn.addEventListener('touchend', e => {
    e.preventDefault();
    handleSubmit();
  });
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

  // 给每个选项直接绑定事件（比事件委托更兼容）
  list.querySelectorAll('.check-item').forEach(item => {
    item.addEventListener('click', () => toggleItem(item));
    item.addEventListener('touchend', e => {
      e.preventDefault();
      toggleItem(item);
    });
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
  const isEmpty = selected.size === 0;
  btn.disabled = isEmpty;
  btn.classList.toggle('active', !isEmpty);
}

/* ===== 提交 ===== */
function handleSubmit() {
  if (selected.size === 0) return;
  const btn = document.getElementById('checkSubmit');
  if (btn.classList.contains('submitted')) return; // 防重复
  btn.classList.add('submitted');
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

  // 是否投过广告
  const hasAds = selected.has('ads');

  // ① 翻转卡
  const flipIcon = document.getElementById('flipIcon');
  const flipTitle = document.getElementById('flipTitle');
  const flipDesc = document.getElementById('flipDesc');

  if (hasAds) {
    // 投过广告专属分支
    flipIcon.textContent = '🔍';
    flipTitle.textContent = '你投过广告，但你可能不知道——';
    flipDesc.textContent = '你同行里效果最好的那批人，花的钱不一定比你多，但他们的投法有一个共同点。这个共同点不是素材好不好、出价高不高——而是大多数人根本没意识到的一个环节。';
  } else if (oldCount + transCount > newCount) {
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
  if (hasAds) {
    // 投过广告专属
    gapText.textContent = '那个环节到底是什么？你的投法和 TOP 同行差在哪一步？下面有一份诊断能帮你看清楚 👇';
    document.getElementById('gapCard').style.background = '#EFF6FF';
    document.getElementById('gapCard').style.borderColor = '#BFDBFE';
    gapText.style.color = '#1E40AF';
  } else if (coverage === 0) {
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

  // ④ 半打码数据面板（动态）
  const dataPanel = document.getElementById('dataPanel');
  if (hasAds) {
    dataPanel.innerHTML = `
      <h4 class="data-header">🔒 你的行业投放数据（部分）</h4>
      <div class="data-grid">
        <div class="data-item">
          <span class="data-label">同行投放 ROI 中位数</span>
          <span class="data-value blurred">1 : *.**</span>
        </div>
        <div class="data-item">
          <span class="data-label">你这行业的单客成本参考</span>
          <span class="data-value blurred">¥ ***</span>
        </div>
        <div class="data-item">
          <span class="data-label">高 ROI 商家的投放组合</span>
          <span class="data-value blurred">*** + ***</span>
        </div>
        <div class="data-item">
          <span class="data-label">同预算下最优渠道分配</span>
          <span class="data-value blurred">***% / ***%</span>
        </div>
      </div>
      <p class="data-unlock">👆 添加顾问，免费解锁完整投放数据</p>`;
  } else {
    dataPanel.innerHTML = `
      <h4 class="data-header">🔒 你的行业同行数据（部分）</h4>
      <div class="data-grid">
        <div class="data-item">
          <span class="data-label">同行获客方式 TOP1</span>
          <span class="data-value blurred">短视频 + ***</span>
        </div>
        <div class="data-item">
          <span class="data-label">平均获客成本</span>
          <span class="data-value blurred">¥ ***/人</span>
        </div>
        <div class="data-item">
          <span class="data-label">最佳获客组合</span>
          <span class="data-value blurred">*** + ***</span>
        </div>
        <div class="data-item">
          <span class="data-label">同行月均新客数</span>
          <span class="data-value blurred">***人/月</span>
        </div>
      </div>
      <p class="data-unlock">👆 添加顾问，免费解锁完整数据</p>`;
  }

  // ⑤ 加微 CTA（动态）
  const ctaBlock = document.getElementById('ctaBlock');
  const quota = 15 + Math.floor(Math.random() * 20);
  if (hasAds) {
    ctaBlock.innerHTML = `
      <div class="cta-qr">
        <div class="qr-box">
          <span>顾问二维码</span>
          <span class="qr-hint">长按识别添加</span>
        </div>
      </div>
      <div class="cta-right">
        <p class="cta-main">添加顾问，<strong>免费做一次投放诊断</strong></p>
        <p class="cta-items">看看你的投法和同行 TOP 差在哪</p>
        <div class="cta-urgency">
          <span class="urgency-dot"></span>
          今日剩余名额：<strong>${quota}</strong> 个
        </div>
      </div>`;
  } else {
    ctaBlock.innerHTML = `
      <div class="cta-qr">
        <div class="qr-box">
          <span>顾问二维码</span>
          <span class="qr-hint">长按识别添加</span>
        </div>
      </div>
      <div class="cta-right">
        <p class="cta-main">添加顾问，<strong>免费领完整报告</strong></p>
        <p class="cta-items">行业数据 + 同行案例 + 获客建议</p>
        <div class="cta-urgency">
          <span class="urgency-dot"></span>
          今日剩余名额：<strong>${quota}</strong> 个
        </div>
      </div>`;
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

/* ===== 社会证明 ===== */
function setSocial() {
  const num = 2000 + Math.floor(Math.random() * 2000);
  document.getElementById('socialText').textContent = `${num.toLocaleString()} 位商家已领取`;
}
