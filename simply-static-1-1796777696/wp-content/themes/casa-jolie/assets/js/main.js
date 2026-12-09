(function () {
	'use strict';
	var cfg = window.cjConfig || {};
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

	/* Mobile menu */
	var header = document.querySelector('.site-header');
	var toggle = document.querySelector('.nav-toggle');
	if (header && toggle) {
		toggle.addEventListener('click', function () {
			var open = header.classList.toggle('nav-open');
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
		$$('.primary-nav a', header).forEach(function (a) {
			a.addEventListener('click', function () {
				header.classList.remove('nav-open');
				toggle.setAttribute('aria-expanded', 'false');
			});
		});
	}

	/* Booking bar: send guests to Cloudbeds */
	var form = document.querySelector('[data-booking]');
	if (form) {
		var ci = form.elements.checkin, co = form.elements.checkout;
		var err = form.querySelector('.book-error');
		var iso = function (d) {
			return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
		};
		ci.min = iso(new Date());
		ci.addEventListener('change', function () {
			if (!ci.value) { return; }
			var next = new Date(ci.value + 'T00:00:00');
			next.setDate(next.getDate() + 1);
			co.min = iso(next);
			if (!co.value || co.value <= ci.value) { co.value = iso(next); }
		});
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			if (!ci.value || !co.value || co.value <= ci.value) {
				err.textContent = 'Choose a check-out date after your check-in date.';
				err.hidden = false;
				return;
			}
			err.hidden = true;
			var vals = { checkin: ci.value, checkout: co.value, adults: form.elements.adults.value, children: form.elements.children.value };
			var tpl = cfg.query || '';
			var useHash = tpl.charAt(0) === '#';
			var qs = tpl.replace(/^#/, '').replace(/\{(\w+)\}/g, function (m, k) {
				return encodeURIComponent(vals[k] !== undefined ? vals[k] : '');
			});
			var base = cfg.bookingUrl;
			if (!qs) { window.location.href = base; return; }
			if (useHash) { window.location.href = base.split('#')[0] + '#' + qs; return; }
			window.location.href = base + (base.indexOf('?') > -1 ? '&' : '?') + qs;
		});
	}

	/* Photo galleries */
	$$('[data-scroll]').forEach(function (btn) {
		btn.addEventListener('click', function () {
			var el = document.querySelector(btn.getAttribute('data-scroll'));
			if (el) { el.scrollBy({ left: el.clientWidth * (+btn.getAttribute('data-dir')), behavior: 'smooth' }); }
		});
	});
})();
