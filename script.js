(function () {
  const WEBHOOK     = "https://script.google.com/macros/s/AKfycbySANkv8nF6Nlx33OcN6ITdfgLmafoKNJPywLp07FW1pCfdqoKIAraIiLgKps4EyywBfw/exec";
  const STORAGE_KEY = 'lucca_maristela_unlocked';

  /* ── Hero load + lock screen entry ── */
  requestAnimationFrame(() => document.querySelector('.hero').classList.add('loaded'));
  requestAnimationFrame(() => document.getElementById('lock-screen').classList.add('appeared'));

  /* ── Relógio ── */
  function updateClock() {
    const el = document.getElementById('hero-clock');
    if (!el) return;
    el.textContent = 'Curitiba · ' + new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo'
    });
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ── Scroll principal ── */
  const hero     = document.getElementById('hero');
  const heroBg   = document.querySelector('.hero-bg');
  const nav      = document.getElementById('nav');
  const progress = document.getElementById('progress');
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y    = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const vh   = window.innerHeight;

      nav.classList.toggle('scrolled', y > 60);
      progress.style.width = (y / docH * 100) + '%';

      /* hero shrink */
      const heroProgress = Math.max(0, Math.min(1, y / (vh * 0.7)));
      hero.style.setProperty('--hero-progress', heroProgress.toFixed(4));

      /* parallax */
      if (heroBg && y < vh * 1.2)
        heroBg.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0)';

      onManifestoScroll();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ── Reveal genérico ── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => io.observe(el));

  /* ── Manifesto scrolly HORIZONTAL ─────────────────────────────────
     Scroll vertical -> translateX da track horizontal.
     O sticky-stage trava na tela enquanto a seção é percorrida. */
  const manifesto    = document.getElementById('manifesto');
  const rail         = manifesto.querySelector('.manifesto-rail');
  const track        = document.getElementById('verses-track');
  const verses       = manifesto.querySelectorAll('.verse');
  const stageImgs    = manifesto.querySelectorAll('.stage-img');
  const stageNum     = document.getElementById('stage-num');
  const stageCurrent = document.getElementById('stage-current');
  const stageBarFill = document.getElementById('stage-bar-fill');
  const totalStages  = verses.length;
  const lastIdx      = totalStages - 1;
  let currentStage   = -1;
  let manifestoInView = false;

  new IntersectionObserver(
    (entries) => entries.forEach(e => { manifestoInView = e.isIntersecting; }),
    { threshold: 0, rootMargin: '20% 0px 20% 0px' }
  ).observe(manifesto);

  function onManifestoScroll() {
    if (!manifestoInView) return;
    const rect       = rail.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return;

    // 0 → entrou no topo da seção · 1 → último verso totalmente visível
    var progress = Math.max(0, Math.min(1, -rect.top / scrollable));

    // ── slide horizontal da track ──
    var translateX = -progress * lastIdx * window.innerWidth;
    if (track) track.style.transform = 'translate3d(' + translateX + 'px, 0, 0)';

    // ── verso "central" no momento (pra ativar bg/overlay/animações) ──
    var idx = Math.max(0, Math.min(lastIdx, Math.round(progress * lastIdx)));

    if (idx !== currentStage) {
      currentStage = idx;
      verses.forEach(function (v, i) { v.classList.toggle('active', i === idx); });
      stageImgs.forEach(function (img, i) { img.classList.toggle('is-active', i === idx); });
      var numStr = String(idx + 1).padStart(2, '0');
      if (stageNum)     stageNum.textContent     = numStr;
      if (stageCurrent) stageCurrent.textContent = numStr;
      manifesto.dataset.stage = idx;
    }

    // ── barra de progresso lateral ──
    if (stageBarFill) stageBarFill.style.height = (progress * 100) + '%';
  }

  onManifestoScroll();
  onScroll();

  /* ── Máscara WhatsApp ── */
  document.getElementById('whatsapp').addEventListener('input', function (e) {
    var v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if      (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4})$/,    '($1) $2-$3');
    else if (v.length >  6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4})/,   '($1) $2-$3');
    else if (v.length >  2) v = v.replace(/^(\d{2})(\d{0,5})/,          '($1) $2');
    else if (v.length >  0) v = '(' + v;
    e.target.value = v;
  });

  /* ── Toast ── */
  var toastEl = document.getElementById('toast');
  var toastTO;
  function toast(msg) {
    clearTimeout(toastTO);
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    toastTO = setTimeout(function () { toastEl.classList.remove('show'); }, 5000);
  }

  /* ── Unlock dossiê ── */
  var section    = document.getElementById('cafe-section');
  var lockScreen = document.getElementById('lock-screen');
  var dossier    = document.getElementById('dossier');

  function showDossier() {
    lockScreen.style.display = 'none';
    dossier.classList.add('active');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        dossier.classList.add('visible');
      });
    });
  }

  function unlockCafe(animate) {
    if (animate) {
      section.classList.add('unlocking');
      setTimeout(function () { section.classList.add('unlocked'); }, 1100);
      setTimeout(function () { section.classList.remove('unlocking'); showDossier(); }, 2400);
    } else {
      section.classList.add('unlocked');
      showDossier();
    }
  }

  if (localStorage.getItem(STORAGE_KEY) === '1')
    requestAnimationFrame(function () { unlockCafe(false); });

  /* ── Webhook ── */
  async function enviar(payload) {
    try {
      await fetch(WEBHOOK, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      return true;
    } catch (err) { console.error('[envio]', err); return false; }
  }

  /* ── Submit ── */
  var btn     = document.getElementById('submit-btn');
  var btnHTML = btn.innerHTML;

  btn.addEventListener('click', async function () {
    var nome     = document.getElementById('nome').value.trim();
    var email    = document.getElementById('email').value.trim();
    var whatsapp = document.getElementById('whatsapp').value.trim();

    if (!nome || !email || !whatsapp)                          { toast('Preencha todos os campos'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))            { toast('E-mail inválido'); return; }
    if (whatsapp.replace(/\D/g, '').length < 10)               { toast('WhatsApp incompleto'); return; }

    btn.disabled  = true;
    btn.innerHTML = 'Enviando…';

    var ok = await enviar({ nome: nome, email: email, whatsapp: whatsapp, origem: 'LP Maristela · Floral do Paraná' });
    btn.disabled = false;

    if (ok) {
      btn.innerHTML = '✓ Recebido';
      localStorage.setItem(STORAGE_KEY, '1');
      ['nome','email','whatsapp'].forEach(function (id) { document.getElementById(id).value = ''; });
      setTimeout(function () { section.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200);
      setTimeout(function () { unlockCafe(true); }, 900);
      setTimeout(function () { toast('Lote revelado · Receita a caminho'); }, 2800);
      setTimeout(function () { btn.innerHTML = btnHTML; }, 5000);
    } else {
      btn.innerHTML = btnHTML;
      toast('Erro ao enviar. Tente novamente.');
    }
  });
})();