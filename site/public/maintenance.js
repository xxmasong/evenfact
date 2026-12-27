(function () {
  var host = document.querySelector('.evenfact-maintenance-host');
  if (!host) return;

  var selector = 'button,input[type="button"],input[type="submit"],a,[role="button"],[role="menuitem"],[role="tab"]';
  var saved = new Map();
  var observer = null;
  var state = null;

  var remember = function (element) {
    if (saved.has(element)) return;
    saved.set(element, {
      disabled: 'disabled' in element ? element.disabled : undefined,
      disabledAttr: element.getAttribute('disabled'),
      ariaDisabled: element.getAttribute('aria-disabled'),
      tabindex: element.getAttribute('tabindex')
    });
  };

  var disable = function (element) {
    if (!(element instanceof Element)) return;
    remember(element);
    // Only write when needed: every write is itself a mutation.
    if ('disabled' in element && !element.disabled && element.matches('button,input[type="button"],input[type="submit"]')) {
      element.disabled = true;
    }
    element.setAttribute('aria-disabled', 'true');
    if (element.matches('a')) element.setAttribute('tabindex', '-1');
  };

  var applyLock = function (root) {
    if (root instanceof Element && root.matches(selector)) disable(root);
    if (root.querySelectorAll) root.querySelectorAll(selector).forEach(disable);
  };

  var restoreAttribute = function (element, name, value) {
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  };

  var unlock = function () {
    delete document.documentElement.dataset.maintenance;
    if (observer) observer.disconnect();
    observer = null;
    saved.forEach(function (before, element) {
      if ('disabled' in element && before.disabled !== undefined) element.disabled = before.disabled;
      restoreAttribute(element, 'disabled', before.disabledAttr);
      restoreAttribute(element, 'aria-disabled', before.ariaDisabled);
      restoreAttribute(element, 'tabindex', before.tabindex);
    });
    saved.clear();
  };

  var lock = function () {
    if (document.documentElement.dataset.maintenance === '1') return;
    document.documentElement.dataset.maintenance = '1';
    applyLock(document);
    observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.type === 'attributes') disable(mutation.target);
        mutation.addedNodes.forEach(applyLock);
      });
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'href']
    });
  };

  var blockedTarget = function (target) {
    return target instanceof Element ? target.closest(selector) : null;
  };

  ['click', 'auxclick'].forEach(function (name) {
    document.addEventListener(name, function (event) {
      if (document.documentElement.dataset.maintenance === '1' && blockedTarget(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
  });
  document.addEventListener('submit', function (event) {
    if (document.documentElement.dataset.maintenance === '1') {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener('keydown', function (event) {
    if (
      document.documentElement.dataset.maintenance === '1' &&
      (event.key === 'Enter' || event.key === ' ') &&
      blockedTarget(event.target)
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  var createToast = function () {
    var toast = document.createElement('div');
    toast.className = 'evenfact-maintenance-toast';
    toast.innerHTML =
      '<svg class="evenfact-maintenance-spinner" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.2-8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
      '<div class="evenfact-maintenance-copy"><strong>Maintenance in progress</strong><span>Demo data is being reset. Back in about 5 minutes.</span>' +
      '<div class="evenfact-maintenance-progress" aria-hidden="true"><i></i></div>' +
      '<small aria-hidden="true"></small></div>';
    host.replaceChildren(toast);
    host.hidden = false;
  };

  var updateToast = function () {
    if (!state) return;
    var started = new Date(state.started_at);
    var until = new Date(state.until);
    if (!Number.isFinite(started.getTime()) || !Number.isFinite(until.getTime())) return;
    var now = Date.now();
    var duration = Math.max(1, until.getTime() - started.getTime());
    var elapsed = Math.min(duration, Math.max(0, now - started.getTime()));
    var minutes = Math.max(1, Math.ceil((until.getTime() - now) / 60000));
    var time = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', hour12: true
    }).format(started);
    var fill = host.querySelector('.evenfact-maintenance-progress i');
    var detail = host.querySelector('.evenfact-maintenance-copy small');
    if (fill) fill.style.width = Math.min(100, elapsed / duration * 100) + '%';
    if (detail) detail.textContent = 'Started ' + time + ' · about ' + minutes + ' min left';
  };

  var render = function (data) {
    var active = Boolean(data && data.maintenance);
    if (!active) {
      state = null;
      host.hidden = true;
      host.replaceChildren();
      unlock();
      return;
    }
    state = data;
    if (!host.firstElementChild) createToast();
    updateToast();
    lock();
  };

  var check = function () {
    updateToast();
    fetch('/api/demo-status', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (response) { return response.ok ? response.json() : Promise.reject(); })
      .then(render)
      .catch(function () {});
  };

  host.hidden = true;
  host.replaceChildren();
  check();
  setInterval(check, 60000);
})();
