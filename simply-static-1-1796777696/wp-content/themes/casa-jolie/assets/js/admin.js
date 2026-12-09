jQuery(function ($) {
	'use strict';

	/* Tabs on the options page */
	var $tabs = $('.cj-tabs a'), $panels = $('.cj-panel');
	if ($tabs.length) {
		var show = function (id) {
			if (!$panels.filter('#' + id).length) { id = $panels.first().attr('id'); }
			$panels.hide().filter('#' + id).show();
			$tabs.removeClass('nav-tab-active').filter('[href="#' + id + '"]').addClass('nav-tab-active');
		};
		$tabs.on('click', function (e) {
			e.preventDefault();
			var id = $(this).attr('href').slice(1);
			show(id);
			if (history.replaceState) { history.replaceState(null, '', '#' + id); }
		});
		show((location.hash || '').slice(1));
	}

	/* Media pickers (single image and sortable galleries) */
	$('.cj-media').each(function () {
		var $w = $(this), multiple = $w.data('multiple') == 1;
		var $in = $w.find('.cj-media-input'), $ul = $w.find('.cj-thumbs'), frame;

		var sync = function () {
			$in.val($ul.children().map(function () { return $(this).attr('data-id'); }).get().join(','));
		};
		if (multiple && $.fn.sortable) { $ul.sortable({ update: sync }); }

		$w.on('click', '.cj-remove', function () { $(this).closest('li').remove(); sync(); });

		$w.on('click', '.cj-choose', function (e) {
			e.preventDefault();
			if (!frame) {
				frame = wp.media({
					title: multiple ? 'Choose images' : 'Choose an image',
					button: { text: 'Use selected' },
					library: { type: 'image' },
					multiple: multiple ? 'add' : false
				});
				frame.on('select', function () {
					if (!multiple) { $ul.empty(); }
					frame.state().get('selection').each(function (att) {
						var a = att.toJSON();
						if ($ul.children('[data-id="' + a.id + '"]').length) { return; }
						var src = (a.sizes && a.sizes.thumbnail) ? a.sizes.thumbnail.url : a.url;
						$('<li>').attr('data-id', a.id)
							.append($('<img>').attr({ src: src, alt: '' }))
							.append('<button type="button" class="cj-remove" aria-label="Remove">&times;</button>')
							.appendTo($ul);
					});
					sync();
				});
			}
			frame.open();
		});
	});
});
