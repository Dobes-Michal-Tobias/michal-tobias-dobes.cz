// Barevný režim: výchozí je nastavení systému, tlačítko v záhlaví ho přepíše.
// Načítá se v <head> bez defer, aby stránka při načtení neproblikla.
(function () {
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var en = root.lang === 'en';
  var btn;

  function saved() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }
  function current() {
    return root.dataset.theme || (system.matches ? 'dark' : 'light');
  }
  // Vložené aplikace (iframe s data-theme-sync) dostanou volbu zprávou; null = podle systému.
  function send(frame) {
    frame.contentWindow.postMessage({ type: 'theme', theme: root.dataset.theme || null }, new URL(frame.src).origin);
  }
  function syncFrames(only) {
    document.querySelectorAll('iframe[data-theme-sync]').forEach(function (f) {
      if (!only || f.contentWindow === only) send(f);
    });
  }
  function label() {
    if (!btn) return;
    var toLight = current() === 'dark';
    btn.textContent = en ? (toLight ? 'light' : 'dark') : (toLight ? 'světlý' : 'tmavý');
    btn.setAttribute('aria-label', en
      ? 'Switch to ' + (toLight ? 'light' : 'dark') + ' mode'
      : 'Přepnout na ' + (toLight ? 'světlý' : 'tmavý') + ' režim');
  }
  function toggle() {
    var next = current() === 'dark' ? 'light' : 'dark';
    // Volba shodná se systémem se neukládá, stránka se tak vrátí k jeho sledování.
    var followSystem = next === (system.matches ? 'dark' : 'light');
    if (followSystem) delete root.dataset.theme; else root.dataset.theme = next;
    try {
      if (followSystem) localStorage.removeItem('theme'); else localStorage.setItem('theme', next);
    } catch (e) {}
    label();
    syncFrames();
  }

  var s = saved();
  if (s === 'dark' || s === 'light') root.dataset.theme = s;
  if (system.addEventListener) system.addEventListener('change', label);

  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'theme-request') syncFrames(e.source);
  });

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('header.site');
    if (!header) return;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-btn';
    btn.addEventListener('click', toggle);
    label();
    (header.querySelector('.lang-switch') || header).appendChild(btn);
  });
})();
