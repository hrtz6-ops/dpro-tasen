// ===== LOADING SCREEN =====
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 1400);
});

// ===== HEADER SCROLL =====
const header = document.getElementById('main-header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
});

// ===== SCROLL ANIMATIONS =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, parseInt(delay));
      // Animate meter fills
      const meters = entry.target.querySelectorAll('.meter-fill');
      meters.forEach(m => setTimeout(() => m.classList.add('animated'), 400 + parseInt(delay)));
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

// ===== PARTICLES =====
function createParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;
  const colors = ['rgba(244,114,182,0.3)', 'rgba(167,139,250,0.3)', 'rgba(251,191,36,0.2)'];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    const size = Math.random() * 6 + 2;
    p.style.cssText = `
      width:${size}px;height:${size}px;
      left:${Math.random()*100}%;
      top:${60 + Math.random()*40}%;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      animation-duration:${6 + Math.random()*8}s;
      animation-delay:${Math.random()*6}s;
    `;
    container.appendChild(p);
  }
}
createParticles();

// ===== TOAST =====
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.querySelector('.toast-message').textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 400);
  }, 2500);
}

// ===== TRACKING (Google Apps Script) =====
// ↓↓↓ GASのWebアプリURLをここに貼り付け ↓↓↓
const GAS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxrIx8x6kuusk2pqAv6lm1EJOCy2M3_pV0SLh3AACB3T_iOONfIUOr7LZd4Le9akIIT/exec';

// ページ読み込み時にIPアドレスを取得
let clientIP = '';
fetch('https://api.ipify.org?format=json')
  .then(r => r.json())
  .then(d => { clientIP = d.ip; })
  .catch(() => { clientIP = '(取得失敗)'; });

function trackClick(buttonType) {
  if (!GAS_ENDPOINT) {
    console.log('[TASEN Tracking] GAS_ENDPOINT未設定。ボタン:', buttonType);
    return;
  }
  const payload = {
    button: buttonType,
    ip: clientIP,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    referrer: document.referrer || '(direct)',
    page: location.href,
  };
  // GASへno-corsでPOST（レスポンスは不要）
  fetch(GAS_ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

// ===== INTERACTIVE BUTTONS =====
const BUTTON_MAP = {
  'cta-header-btn':  'はじめる（ヘッダー）',
  'hero-start-btn':  '友達に推してもらう（ヒーロー）',
  'hero-agent-btn':  '友達を推す（ヒーロー）',
  'cta-player-btn':  '友達に推してもらう（CTA）',
  'cta-agent-btn':   '友達を推す（CTA）',
};

document.querySelectorAll('#hero-start-btn, #cta-player-btn, #hero-agent-btn, #cta-agent-btn, #cta-header-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    trackClick(BUTTON_MAP[btn.id] || btn.id);
    showToast('Coming soon! 🚀 プロトタイプ版です');
  });
});

// Notification accept button
const notifBtn = document.getElementById('notif-accept-btn');
if (notifBtn) {
  notifBtn.addEventListener('click', () => {
    notifBtn.textContent = '✅ 承認しました！';
    notifBtn.style.background = 'linear-gradient(135deg,#22c55e,#4ade80)';
    setTimeout(() => {
      notifBtn.innerHTML = '<span>🙄</span> 仕方ないから行く';
      notifBtn.style.background = '';
    }, 2000);
  });
}

// Match button
const matchBtn = document.getElementById('match-btn');
if (matchBtn) {
  matchBtn.addEventListener('click', () => {
    const heart = document.getElementById('match-heart');
    matchBtn.classList.add('matched');
    matchBtn.innerHTML = '<span>🎉</span> マッチ成立！';
    if (heart) heart.style.transform = 'scale(1.5)';
    setTimeout(() => {
      matchBtn.classList.remove('matched');
      matchBtn.innerHTML = '<span>👆</span> スワイプしてマッチング';
      if (heart) heart.style.transform = '';
    }, 2500);
  });
}

// Approval button
const approvalGo = document.getElementById('approval-go');
if (approvalGo) {
  approvalGo.addEventListener('click', () => {
    approvalGo.classList.add('accepted');
    approvalGo.innerHTML = '<span>🎉 行ってくる！</span>';
    setTimeout(() => {
      approvalGo.classList.remove('accepted');
      approvalGo.innerHTML = '<span class="go-text">そこまで言うなら行く</span><span class="go-emoji">🙄💕</span>';
    }, 2500);
  });
}
