// Additions to Keystatic's interface, which has no options for these:
// - the admin's own pages (Series, Settings) in Keystatic's sidebar;
// - Keystatic's dashboard leads to the series overview instead;
// - no branch picker or branch section: everything is saved to one branch.
// All are re-applied whenever Keystatic re-renders.
// Only ASCII in this file; the labels come from window.__lichtval.
(function () {
  var cfg = window.__lichtval || {};
  var DASHBOARD = /^\/keystatic(\/branch\/[^/]+)?\/?$/;

  function redirectDashboard() {
    if (DASHBOARD.test(location.pathname)) location.replace(cfg.series ? cfg.series.href : '/series');
  }

  // A copy of Keystatic's "Pages" sidebar item, pointing to one of our pages.
  function addItem(anchor, id, item, where) {
    if (!item || document.getElementById(id)) return;
    var li = anchor.parentElement.cloneNode(true);
    li.id = id;
    var link = li.querySelector('a');
    link.setAttribute('href', item.href);
    link.removeAttribute('aria-current');
    link.removeAttribute('data-react-aria-pressable');
    var label = li.querySelector('[title]');
    if (!label) return;
    label.setAttribute('title', item.label);
    label.textContent = item.label;
    if (where === 'before') anchor.parentElement.before(li);
    else anchor.parentElement.after(li);
  }

  function addMenuItems() {
    var anchors = document.querySelectorAll('li > a[href]');
    for (var i = 0; i < anchors.length; i++) {
      if (!/\/collection\/pages$/.test(anchors[i].getAttribute('href'))) continue;
      addItem(anchors[i], 'lichtval-series', cfg.series, 'before');
      addItem(anchors[i], 'lichtval-settings', cfg.settings, 'after');
      return;
    }
  }

  // Keystatic labels both with its localized "currentBranch" string.
  var BRANCH_LABELS = ['Huidige tak', 'Current branch'];

  function hideBranchUi() {
    // Sidebar: the branch combobox and the git menu sit together in one row.
    var inputs = document.querySelectorAll('input[aria-label]');
    for (var i = 0; i < inputs.length; i++) {
      if (BRANCH_LABELS.indexOf(inputs[i].getAttribute('aria-label')) === -1) continue;
      // Walk up a few levels to the row that also holds the git menu button,
      // and only hide it when that row was really found.
      var row = inputs[i].parentElement;
      var found = false;
      for (var depth = 0; row && depth < 6; depth++, row = row.parentElement) {
        if (row.querySelector('button[aria-haspopup="true"], button[aria-haspopup="menu"]')) {
          found = true;
          break;
        }
      }
      if (found && row.style.display !== 'none') row.style.display = 'none';
    }
  }

  // Each addition on its own, so one failing cannot stop the others.
  function apply() {
    [redirectDashboard, hideBranchUi, addMenuItems].forEach(function (fn) {
      try {
        fn();
      } catch (err) {
        console.warn('lichtval-extras:', err);
      }
    });
  }
  new MutationObserver(apply).observe(document.documentElement, { childList: true, subtree: true });
  apply();
})();
