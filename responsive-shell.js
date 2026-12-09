/* Responsive shell: the Menu button that opens the navigation board below 1100px.
   Pairs with responsive-shell.css. No inline handlers (the page CSP blocks them). */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width:1100px)');
  var btn = null;
  var backdrop = null;

  function nav() { return document.querySelector('.srv2-global-nav.rw-sidebar'); }

  function setOpen(open) {
    document.body.classList.toggle('rs-menu-open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
  }
  function close() { setOpen(false); }

  function ensure() {
    var top = document.querySelector('.srv2-global-top');
    if (!top) return false;
    if (!btn || !btn.isConnected) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rs-menu-btn';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Menu');
      var bars = document.createElement('span');
      bars.className = 'rs-bars';
      bars.setAttribute('aria-hidden', 'true');
      var label = document.createElement('span');
      label.textContent = 'Menu';
      btn.append(bars, label);
      btn.addEventListener('click', function () {
        setOpen(!document.body.classList.contains('rs-menu-open'));
      });
      top.insertBefore(btn, top.firstChild);
    } else if (btn.parentElement !== top) {
      top.insertBefore(btn, top.firstChild);
    }
    if (!backdrop || !backdrop.isConnected) {
      backdrop = document.createElement('div');
      backdrop.className = 'rs-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);
    }
    var n = nav();
    if (n && !n.id) n.id = 'rsNav';
    if (n) btn.setAttribute('aria-controls', n.id);
    return true;
  }

  // Close after choosing a destination; keep open while a group only expands its topics.
  document.addEventListener('click', function (e) {
    if (!document.body.classList.contains('rs-menu-open')) return;
    var t = e.target;
    if (t.closest && t.closest('.rs-menu-btn')) return;
    var n = nav();
    if (n && n.contains(t)) {
      var item = t.closest('.rw-nav-item');
      if (t.closest('.rw-subtopic') || (item && !item.hasAttribute('aria-controls'))) setTimeout(close, 0);
      return;
    }
    close();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('rs-menu-open')) {
      close();
      if (btn) btn.focus();
    }
  });

  window.addEventListener('hashchange', close);
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () {
    close();
    ensure();
  });

  // The workspace nav and title bar are built by other scripts; wait for them, then stay in step.
  var tries = 0;
  (function wait() {
    if (ensure() && nav()) return;
    if (++tries < 40) setTimeout(wait, 250);
  })();
  window.addEventListener('load', ensure);
  window.addEventListener('hashchange', function () { setTimeout(ensure, 0); });
})();
