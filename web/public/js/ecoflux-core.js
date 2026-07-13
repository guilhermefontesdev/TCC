/**
 * EcoFlux Core v3.0
 * Utilitários compartilhados: auth, API, tema, toast, modal, navegação, formatação, simulação
 */

const EcoFlux = (function () {
  const API_BASE = window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : window.location.origin;
  const ADMIN_EMAILS = ['admin@ecoflux.com', 'guilherme.fontes.dev@gmail.com'];
  const THEME_KEY = 'eco_theme';

  // ─── TEMA (claro/escuro) ────────────────────────────────────────────────────
  function getTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setTheme(theme) {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
    });
    window.dispatchEvent(new CustomEvent('eco-theme-change', { detail: { theme } }));
  }

  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
    return next;
  }

  function initTheme() {
    setTheme(getTheme());
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-toggle]');
      if (btn) toggleTheme();
    });
  }

  // ─── ÍCONES (Lucide) ─────────────────────────────────────────────────────────
  function icons() {
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }

  function icon(name, cls = 'w-5 h-5') {
    return `<i data-lucide="${name}" class="${cls}" aria-hidden="true"></i>`;
  }

  // ─── AUTH ─────────────────────────────────────────────────────────────────
  function getToken() { return localStorage.getItem('eco_token'); }
  function setToken(t) { localStorage.setItem('eco_token', t); }
  function clearAuth() {
    localStorage.removeItem('eco_token');
    localStorage.removeItem('eco_user');
  }
  function getUser() {
    try { return JSON.parse(localStorage.getItem('eco_user') || 'null'); }
    catch { return null; }
  }
  function setUser(u) { localStorage.setItem('eco_user', JSON.stringify(u)); }

  function checkAuth(redirect = true) {
    if (!getToken()) {
      if (redirect) window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  function logout() { clearAuth(); window.location.href = 'login.html'; }

  function isAdmin() {
    const u = getUser();
    return u && (u.role === 'admin' || ADMIN_EMAILS.includes(u.email));
  }

  // ─── API ──────────────────────────────────────────────────────────────────
  async function api(endpoint, options = {}) {
    const token = getToken();
    const config = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    };
    if (options.body) config.body = JSON.stringify(options.body);

    const response = await fetch(`${API_BASE}${endpoint}`, config);

    if (response.status === 401) { clearAuth(); window.location.href = 'login.html'; return null; }

    const data = await response.json();
    if (!response.ok) throw { status: response.status, ...data };
    return data;
  }

  // ─── TOAST ────────────────────────────────────────────────────────────────
  const TOAST_CFG = {
    success: { cls: 'badge-success', icon: 'check-circle-2' },
    error:   { cls: 'badge-danger',  icon: 'x-circle' },
    warning: { cls: 'badge-warning', icon: 'alert-triangle' },
    info:    { cls: 'badge-info',    icon: 'info' },
  };

  function _toastContainer() {
    let el = document.getElementById('eco-toasts');
    if (!el) {
      el = document.createElement('div');
      el.id = 'eco-toasts';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.className = 'fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none';
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(message, type = 'success', duration = 4000) {
    const c = TOAST_CFG[type] || TOAST_CFG.info;
    const container = _toastContainer();
    const el = document.createElement('div');
    el.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border border-border
      bg-surface shadow-card text-sm font-medium text-text opacity-0 translate-x-4 transition-all duration-300`;
    el.innerHTML = `
      <span class="${c.cls} !rounded-xl !p-2">${icon(c.icon, 'w-4 h-4')}</span>
      <span class="flex-1">${message}</span>
      <button type="button" aria-label="Fechar notificação" class="icon-btn !w-7 !h-7 shrink-0">${icon('x', 'w-4 h-4')}</button>`;
    container.appendChild(el);
    icons();

    el.querySelector('button').addEventListener('click', () => _dismissToast(el));
    requestAnimationFrame(() => { el.classList.remove('opacity-0', 'translate-x-4'); });
    const timer = setTimeout(() => _dismissToast(el), duration);
    el.dataset.timer = timer;
  }

  function _dismissToast(el) {
    clearTimeout(el.dataset.timer);
    el.classList.add('opacity-0', 'translate-x-4');
    setTimeout(() => el.remove(), 300);
  }

  // ─── MODAL ────────────────────────────────────────────────────────────────
  let _lastFocused = null;

  function _trapFocus(container, e) {
    const focusables = container.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  }

  function modal({ title, content, actions = [], onClose, width = 'max-w-lg' }) {
    _lastFocused = document.activeElement;

    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in';

    const btns = actions.map(a => `
      <button type="button" data-modal-action="${a.id || a.label}"
        class="${a.primary ? 'btn-primary' : 'btn-secondary'} flex-1">${a.label}</button>
    `).join('');

    overlay.innerHTML = `
      <div class="eco-modal-box card w-full ${width} p-6 sm:p-8 animate-slide-up shadow-soft dark:shadow-soft-dark"
           role="dialog" aria-modal="true" aria-labelledby="eco-modal-title">
        <div class="flex items-start justify-between gap-4 mb-4">
          <h3 id="eco-modal-title" class="text-xl font-bold text-text">${title}</h3>
          <button type="button" class="eco-modal-close icon-btn" aria-label="Fechar">${icon('x', 'w-5 h-5')}</button>
        </div>
        <div class="text-[15px] leading-relaxed text-text-muted">${content}</div>
        ${actions.length ? `<div class="flex gap-3 mt-6">${btns}</div>` : ''}
      </div>`;

    function close() {
      overlay.remove();
      document.removeEventListener('keydown', onKeydown);
      onClose?.();
      if (_lastFocused?.focus) _lastFocused.focus();
    }

    function onKeydown(e) {
      if (e.key === 'Escape') close();
      else _trapFocus(overlay.querySelector('.eco-modal-box'), e);
    }

    overlay.querySelector('.eco-modal-close').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKeydown);

    actions.forEach(a => {
      const btn = overlay.querySelector(`[data-modal-action="${a.id || a.label}"]`);
      if (btn && a.action) btn.addEventListener('click', () => { a.action(); if (a.closeOnClick !== false) close(); });
    });

    document.body.appendChild(overlay);
    icons();

    const focusables = overlay.querySelectorAll('a[href], button:not([disabled]), input, select, textarea');
    (focusables[1] || focusables[0])?.focus();

    return { close, el: overlay };
  }

  // ─── NAVEGAÇÃO DINÂMICA ───────────────────────────────────────────────────
  const NAV_PRIMARY = [
    { id: 'dashboard',    label: 'Dashboard',     href: 'dashboard.html',    icon: 'layout-dashboard' },
    { id: 'equipamentos', label: 'Equipamentos',  href: 'equipamentos.html', icon: 'plug-zap' },
    { id: 'relatorios',   label: 'Relatórios',    href: 'relatorios.html',   icon: 'file-bar-chart-2' },
    { id: 'alertas',      label: 'Alertas',       href: 'alertas.html',      icon: 'bell' },
    { id: 'chatbot',      label: 'Assistente IA', href: 'chatbot.html',      icon: 'bot' },
  ];

  const NAV_MORE = [
    { id: 'consumo',       label: 'Consumo em Tempo Real', href: 'consumo-tempo-real.html', icon: 'radio-tower' },
    { id: 'historico',     label: 'Histórico',             href: 'historico.html',          icon: 'calendar-clock' },
    { id: 'iot',           label: 'Integração IoT',        href: 'iot-integracao.html',     icon: 'globe' },
    { id: 'recomendacoes', label: 'Recomendações',         href: 'recomendacoes.html',      icon: 'lightbulb' },
    { id: 'suporte',       label: 'Suporte',               href: 'suporte.html',            icon: 'headphones' },
    { id: 'manual',        label: 'Manual de Uso',         href: 'manual.html',             icon: 'book-open' },
  ];

  function _navItem(item, activeId, mobile = false) {
    const isActive = item.id === activeId;
    const current = isActive ? ' aria-current="page"' : '';
    if (mobile) {
      return `<a href="${item.href}" class="dd-item"${current}>${icon(item.icon, 'w-[18px] h-[18px]')}<span>${item.label}</span></a>`;
    }
    return `<a href="${item.href}" class="nav-link"${current}>${item.label}</a>`;
  }

  function renderNav(activeId) {
    const container = document.getElementById('navbar');
    if (!container) return;
    const user = getUser();
    const adm = isAdmin();
    const moreActive = NAV_MORE.some(item => item.id === activeId);
    const initial = (user?.nome || user?.name || '?')[0]?.toUpperCase() || '?';
    const firstName = (user?.nome || user?.name || 'Perfil').split(' ')[0];

    const primaryLinks = NAV_PRIMARY.map(item => _navItem(item, activeId)).join('');
    const moreLinksDesktop = NAV_MORE.map(item => {
      const current = item.id === activeId ? ' aria-current="page"' : '';
      return `<a href="${item.href}" class="dd-item"${current}>${icon(item.icon, 'w-[18px] h-[18px]')}<span>${item.label}</span></a>`;
    }).join('');

    const adminLinkDesktop = adm
      ? `<div class="divider my-1.5"></div><a href="admin.html" class="dd-item text-warning">${icon('shield', 'w-[18px] h-[18px]')}<span>Administração</span></a>`
      : '';

    const allMobileLinks = [...NAV_PRIMARY, ...NAV_MORE].map(item => _navItem(item, activeId, true)).join('');
    const adminLinkMobile = adm
      ? `<a href="admin.html" class="dd-item text-warning">${icon('shield', 'w-[18px] h-[18px]')}<span>Administração</span></a>`
      : '';

    container.innerHTML = `
      <header class="sticky top-0 z-40 bg-surface/90 backdrop-blur border-b border-border">
        <div class="page-container h-[72px] flex items-center justify-between gap-4">
          <a href="dashboard.html" class="flex items-center gap-3 shrink-0" aria-label="EcoFlux — ir para o Dashboard">
            <div class="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-primary-contrast shrink-0">
              ${icon('zap', 'w-5 h-5')}
            </div>
            <span class="text-xl font-bold text-text hidden sm:inline">EcoFlux</span>
          </a>

          <nav aria-label="Navegação principal" class="hidden lg:flex items-center gap-7 flex-1 justify-center">
            ${primaryLinks}
            <div class="relative">
              <button id="eco-more-btn" class="nav-link inline-flex items-center gap-1" aria-haspopup="true" aria-expanded="false" aria-controls="eco-more-menu"${moreActive ? ' aria-current="page"' : ''}>
                Mais ${icon('chevron-down', 'w-4 h-4')}
              </button>
              <div id="eco-more-menu" class="hidden absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-64 card p-2 z-50">
                ${moreLinksDesktop}${adminLinkDesktop}
              </div>
            </div>
          </nav>

          <div class="flex items-center gap-2 shrink-0">
            <button type="button" data-theme-toggle class="icon-btn" aria-label="Alternar tema claro/escuro" aria-pressed="false">
              ${icon('sun', 'w-5 h-5 dark:hidden')}
              ${icon('moon', 'w-5 h-5 hidden dark:block')}
            </button>

            <div class="relative hidden sm:block">
              <button id="eco-user-btn" class="flex items-center gap-2 border border-border rounded-2xl py-1.5 pl-1.5 pr-3 hover:bg-surface-alt transition-colors" aria-haspopup="true" aria-expanded="false" aria-controls="eco-user-menu">
                <span class="w-8 h-8 rounded-xl bg-primary/15 text-primary-hover dark:text-primary flex items-center justify-center text-sm font-bold" aria-hidden="true">${initial}</span>
                <span class="text-sm font-medium text-text max-w-[100px] truncate">${firstName}</span>
                ${icon('chevron-down', 'w-4 h-4 text-text-muted')}
              </button>
              <div id="eco-user-menu" class="hidden absolute top-[calc(100%+10px)] right-0 w-60 card p-2 z-50">
                <div class="px-3.5 py-2.5 border-b border-border mb-1.5">
                  <p class="text-sm font-semibold text-text truncate">${user?.nome || user?.name || 'Usuário'}</p>
                  <p class="text-xs text-text-muted truncate">${user?.email || ''}</p>
                  ${adm ? `<span class="badge-warning mt-1.5">${icon('shield', 'w-3 h-3')} Admin</span>` : ''}
                </div>
                <a href="perfil.html" class="dd-item">${icon('user', 'w-[18px] h-[18px]')}<span>Meu Perfil</span></a>
                <a href="configuracoes.html" class="dd-item">${icon('settings', 'w-[18px] h-[18px]')}<span>Configurações</span></a>
                <div class="divider my-1.5"></div>
                <button type="button" id="eco-logout-btn" class="dd-item w-full text-danger">${icon('log-out', 'w-[18px] h-[18px]')}<span>Sair da conta</span></button>
              </div>
            </div>

            <button type="button" id="eco-mobile-btn" class="icon-btn lg:hidden" aria-label="Abrir menu de navegação" aria-expanded="false" aria-controls="eco-mobile-menu">
              ${icon('menu', 'w-5 h-5')}
            </button>
          </div>
        </div>

        <div id="eco-mobile-menu" class="hidden lg:hidden border-t border-border bg-surface">
          <nav aria-label="Navegação (móvel)" class="page-container py-3 flex flex-col gap-1 max-h-[70vh] overflow-y-auto">
            ${allMobileLinks}${adminLinkMobile}
            <div class="divider my-1.5"></div>
            <a href="perfil.html" class="dd-item">${icon('user', 'w-[18px] h-[18px]')}<span>Meu Perfil</span></a>
            <a href="configuracoes.html" class="dd-item">${icon('settings', 'w-[18px] h-[18px]')}<span>Configurações</span></a>
            <button type="button" id="eco-logout-btn-mobile" class="dd-item w-full text-danger">${icon('log-out', 'w-[18px] h-[18px]')}<span>Sair da conta</span></button>
          </nav>
        </div>
      </header>`;

    icons();
    initTheme();

    // Dropdown helpers
    function toggleMenu(btn, menu, open) {
      menu.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', String(open));
    }
    function closeAll() {
      ['eco-more-menu', 'eco-user-menu', 'eco-mobile-menu'].forEach(id => {
        const el = document.getElementById(id);
        const btn = document.getElementById(id.replace('menu', 'btn'));
        if (el) el.classList.add('hidden');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    const moreBtn = document.getElementById('eco-more-btn');
    const moreMenu = document.getElementById('eco-more-menu');
    moreBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const open = moreMenu.classList.contains('hidden');
      closeAll();
      toggleMenu(moreBtn, moreMenu, open);
    });

    const userBtn = document.getElementById('eco-user-btn');
    const userMenu = document.getElementById('eco-user-menu');
    userBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const open = userMenu.classList.contains('hidden');
      closeAll();
      toggleMenu(userBtn, userMenu, open);
    });

    const mobileBtn = document.getElementById('eco-mobile-btn');
    const mobileMenu = document.getElementById('eco-mobile-menu');
    mobileBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const open = mobileMenu.classList.contains('hidden');
      closeAll();
      toggleMenu(mobileBtn, mobileMenu, open);
    });

    document.addEventListener('click', closeAll);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

    document.getElementById('eco-logout-btn')?.addEventListener('click', logout);
    document.getElementById('eco-logout-btn-mobile')?.addEventListener('click', logout);
  }

  // ─── SKELETON ─────────────────────────────────────────────────────────────
  function skeleton(lines = [60, 80, 40]) {
    return lines.map(w => `<div class="skeleton h-3.5 mb-2.5" style="width:${w}%"></div>`).join('');
  }

  function skeletonCard(h = 120) {
    return `<div class="p-6"><div class="skeleton" style="height:${h}px"></div></div>`;
  }

  // ─── FORMATAÇÃO ───────────────────────────────────────────────────────────
  function currency(v) { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v); }
  function kwh(v) { return `${parseFloat(v).toFixed(1)} kWh`; }
  function pct(v) { return (v >= 0 ? '+' : '') + v.toFixed(1) + '%'; }
  function dtFmt(d) { return new Intl.DateTimeFormat('pt-BR').format(new Date(d)); }

  // ─── GERAÇÃO DE DADOS SIMULADOS ───────────────────────────────────────────
  function jitter(base, pct = 0.1) { return +(base * (1 + (Math.random() * 2 - 1) * pct)).toFixed(2); }

  const CONSUMPTION_CURVE = [0.30,0.25,0.20,0.20,0.22,0.38,0.75,1.05,0.85,0.72,0.65,0.80,0.95,0.88,0.75,0.70,0.82,1.05,1.28,1.35,1.12,0.92,0.72,0.50];

  function liveConsumption() {
    const h = new Date().getHours();
    return +(1.2 * CONSUMPTION_CURVE[h] * jitter(1, 0.12)).toFixed(2);
  }

  function hourlyData(points = 24) {
    return Array.from({ length: points }, (_, i) => +(1.2 * CONSUMPTION_CURVE[i] * jitter(1, 0.15)).toFixed(2));
  }

  function monthlyData() {
    const months = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const base = [360,385,310,285,305,265,258,280,255,245,240,252];
    return { labels: months, data: base.map(v => jitter(v, 0.05)) };
  }

  function weeklyData() {
    const days = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
    const base = [8.5,9.1,8.8,9.4,10.2,11.5,10.8];
    return { labels: days, data: base.map(v => jitter(v, 0.08)) };
  }

  // ─── GRÁFICOS (cores adaptadas ao tema) ──────────────────────────────────
  function chartColors() {
    const dark = document.documentElement.classList.contains('dark');
    return {
      primary: dark ? '#f7bf1a' : '#f2b400',
      text: dark ? '#b9a99c' : '#7a5d50',
      grid: dark ? '#3d2f27' : '#e6ddd3',
      surface: dark ? '#251b16' : '#ffffff',
      success: dark ? '#86efac' : '#166534',
      warning: dark ? '#fcd34d' : '#92400e',
      danger: dark ? '#fca5a5' : '#991b1b',
      info: dark ? '#7dd3fc' : '#0c4a6e',
    };
  }

  // ─── UTILITÁRIOS DOM ──────────────────────────────────────────────────────
  function setLoading(btn, loading, text = 'Carregando...') {
    if (loading) {
      btn.dataset.originalText = btn.innerHTML;
      btn.textContent = text;
      btn.disabled = true;
    } else {
      btn.innerHTML = btn.dataset.originalText || btn.textContent;
      btn.disabled = false;
      icons();
    }
  }

  function fieldError(inputEl, message) {
    inputEl.classList.add('!border-danger');
    inputEl.setAttribute('aria-invalid', 'true');
    let err = inputEl.parentElement.querySelector('.field-err');
    if (!err) {
      err = document.createElement('p');
      err.className = 'field-err field-error';
      err.setAttribute('role', 'alert');
      const id = `${inputEl.id || 'field'}-error`;
      err.id = id;
      inputEl.setAttribute('aria-describedby', id);
      inputEl.parentElement.appendChild(err);
    }
    err.textContent = message;
  }

  function fieldOk(inputEl) {
    inputEl.classList.remove('!border-danger');
    inputEl.removeAttribute('aria-invalid');
    const err = inputEl.parentElement.querySelector('.field-err');
    if (err) err.remove();
  }

  // ─── INSIGHTS SIMULADOS ──────────────────────────────────────────────────
  const INSIGHTS_POOL = [
    { type: 'warning', icon: 'zap', title: 'Consumo elevado detectado', desc: 'Seu consumo esta semana está 18% acima da média histórica.', action: 'Ver relatório' },
    { type: 'warning', icon: 'thermometer', title: 'Ar-condicionado acima do padrão', desc: 'O ar-condicionado da sala operou 3h a mais que o habitual ontem.', action: 'Ver detalhes' },
    { type: 'info', icon: 'lightbulb', title: 'Horário de pico identificado', desc: 'Você usa mais energia entre 18h–21h. Deslocar tarefas pode economizar até R$ 15/mês.', action: 'Ver dicas' },
    { type: 'success', icon: 'trophy', title: 'Meta do mês atingida!', desc: 'Você manteve o consumo abaixo de 280 kWh este mês. Parabéns!', action: null },
    { type: 'info', icon: 'plug', title: 'Dispositivo em standby constante', desc: 'A TV da sala ficou em standby por mais de 48h consecutivas. Considere desligar da tomada.', action: 'Ver aparelhos' },
    { type: 'warning', icon: 'droplet', title: 'Chuveiro com consumo irregular', desc: 'O chuveiro elétrico apresentou picos de consumo fora do horário habitual.', action: 'Investigar' },
  ];

  function getInsights(count = 3) {
    const shuffled = [...INSIGHTS_POOL].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  // ─── EXPORT ───────────────────────────────────────────────────────────────
  return {
    API_BASE,
    getTheme, setTheme, toggleTheme, initTheme,
    icons, icon,
    getToken, setToken, clearAuth,
    getUser, setUser,
    checkAuth, logout, isAdmin,
    api,
    toast,
    modal,
    renderNav,
    skeleton, skeletonCard,
    currency, kwh, pct, dtFmt,
    jitter, liveConsumption, hourlyData, monthlyData, weeklyData, chartColors,
    setLoading, fieldError, fieldOk,
    getInsights,
    CONSUMPTION_CURVE,
    trapFocus: _trapFocus,
  };
})();

window.EcoFlux = EcoFlux;
