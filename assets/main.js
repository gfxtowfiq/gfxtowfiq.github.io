/* Mrridha Towfiq Hassan Abir — portfolio interactions */
(function () {
  'use strict';
  var EMAIL = 'towfiqhassan.com@gmail.com';
  var WA = '8801721005865';
  function $(id) { return document.getElementById(id); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile nav */
  var toggle = $('navToggle'), nav = $('mainNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
  }

  /* copy email */
  function wireCopy(id) {
    var btn = $(id);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var original = btn.textContent;
      function done() { btn.textContent = 'Copied \u2713'; setTimeout(function () { btn.textContent = original; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(done, done);
      else {
        var ta = document.createElement('textarea');
        ta.value = EMAIL; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done();
      }
    });
  }
  wireCopy('copyEmail'); wireCopy('copyEmailTop');

  /* footer year + Dhaka clock */
  var year = $('year'); if (year) year.textContent = new Date().getFullYear();
  var clock = $('dhkClock');
  function tickClock() {
    if (!clock) return;
    try { clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' }).format(new Date()) + ' BST'; }
    catch (e) { clock.textContent = ''; }
  }
  tickClock(); setInterval(tickClock, 30000);

  /* reveal on scroll + skill bars + counters */
  function fillBars(scope) {
    scope.querySelectorAll('.bar i[data-w]').forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; });
  }
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-to'));
    if (isNaN(target)) return;
    var suffix = '';
    if (reduce) { el.textContent = target + suffix; return; }
    var start = null, dur = 1200;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var revealEls = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    fillBars(document);
    document.querySelectorAll('.count').forEach(runCount);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          fillBars(en.target);
          en.target.querySelectorAll('.count').forEach(runCount);
          if (en.target.classList.contains('count')) runCount(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
    setTimeout(function () { revealEls.forEach(function (el) { el.classList.add('in'); }); fillBars(document); }, 900);
  }

  /* work gallery filter */
  var filters = document.querySelectorAll('#workFilters button');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filters.forEach(function (b) { b.classList.remove('on'); });
      btn.classList.add('on');
      var f = btn.getAttribute('data-filter');
      document.querySelectorAll('#workGrid .project').forEach(function (card) {
        card.style.display = (f === 'all' || card.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  });

  /* order form -> WhatsApp / email links */
  var form = $('orderForm');
  if (form) {
    var sel = $('ordItem');
    function updateOrderLinks() {
      var name = $('ordName').value.trim();
      var contact = $('ordContact').value.trim();
      var opt = sel.options[sel.selectedIndex];
      var label = opt ? opt.textContent.trim() : '';
      var deadline = $('ordDeadline').value.trim();
      var qty = $('ordQty').value.trim();
      var details = $('ordDetails').value.trim();
      var lines = ['Hello Abir, I would like to place an order.', '', 'Item: ' + label];
      if (name) lines.push('Name: ' + name);
      if (contact) lines.push('My contact: ' + contact);
      if (deadline) lines.push('Deadline: ' + deadline);
      if (qty) lines.push('Quantity / size: ' + qty);
      if (details) lines.push('', 'About the project:', details);
      var msg = lines.join('\n');
      $('ordSendWa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      $('ordSendEm').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Order: ' + label) + '&body=' + encodeURIComponent(msg);
    }
    ['ordName', 'ordContact', 'ordItem', 'ordDeadline', 'ordQty', 'ordDetails'].forEach(function (id) {
      var el = $(id);
      if (el) { el.addEventListener('input', updateOrderLinks); el.addEventListener('change', updateOrderLinks); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    /* preselect from ?item= (e.g. order.html?item=D-004 or ?item=svc-packaging) */
    var key = new URLSearchParams(location.search).get('item');
    if (key) {
      for (var i = 0; i < sel.options.length; i++) {
        var k = sel.options[i].getAttribute('data-key');
        if (k === key || k === 'proj-' + key || k === 'svc-' + key) { sel.selectedIndex = i; break; }
      }
    }
    updateOrderLinks();
  }

  /* autoplay demo videos when visible */
  document.querySelectorAll('video.demo-video').forEach(function (v) {
    var pr = v.play && v.play();
    if (pr && pr.catch) pr.catch(function () {});
  });
})();
