// dental_lab/static/src/js/dental_lab_theme.js
// Theme selector for the dental lab portal: Light / Dark / System.
//  - The choice is stored in localStorage ('dental_lab_theme': 'light' | 'dark' | 'system').
//  - 'system' (the default) follows the OS preference and updates live when it changes.
//  - <html data-dl-theme="light|dark"> is also set very early by an inline script in the
//    <head> (views/portal_templates.xml) to avoid a flash of the wrong theme.
(function () {
    var STORAGE_KEY = 'dental_lab_theme';
    var OPTIONS = [
        { value: 'light', label: 'Light', icon: 'fa-sun-o' },
        { value: 'dark', label: 'Dark', icon: 'fa-moon-o' },
        { value: 'system', label: 'System', icon: 'fa-desktop' },
    ];
    var root = document.documentElement;
    var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function readPreference() {
        try {
            var value = window.localStorage.getItem(STORAGE_KEY);
            return value === 'dark' || value === 'light' ? value : 'system';
        } catch (e) {
            return 'system';
        }
    }

    function writePreference(value) {
        try {
            if (value === 'system') {
                window.localStorage.removeItem(STORAGE_KEY);
            } else {
                window.localStorage.setItem(STORAGE_KEY, value);
            }
        } catch (e) { /* storage unavailable (private mode): choice just won't persist */ }
    }

    function systemTheme() {
        return media && media.matches ? 'dark' : 'light';
    }

    function resolvedTheme(pref) {
        return pref === 'system' ? systemTheme() : pref;
    }

    var switcher = null;

    function refreshSwitcher(pref) {
        if (!switcher) {
            return;
        }
        switcher.setAttribute('data-pref', pref);
        var btn = switcher.querySelector('.o_dl_theme_toggle');
        var current = OPTIONS.filter(function (o) { return o.value === pref; })[0];
        var label = 'Theme: ' + current.label;
        btn.setAttribute('title', label);
        btn.setAttribute('aria-label', label);
        Array.prototype.forEach.call(switcher.querySelectorAll('.o_dl_theme_option'), function (item) {
            var active = item.getAttribute('data-value') === pref;
            item.setAttribute('aria-checked', active ? 'true' : 'false');
            item.classList.toggle('is-active', active);
        });
    }

    function applyPreference(pref) {
        root.setAttribute('data-dl-theme', resolvedTheme(pref));
        refreshSwitcher(pref);
    }

    function setMenuOpen(open) {
        if (!switcher) {
            return;
        }
        var menu = switcher.querySelector('.o_dl_theme_menu');
        var btn = switcher.querySelector('.o_dl_theme_toggle');
        menu.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function buildSwitcher() {
        if (document.querySelector('.o_dl_theme_switcher')) {
            return;
        }
        // Only on portal pages (not on the public website, if it is installed).
        if (!document.querySelector('.o_portal_wrap, .o_dl_form_view, .o_dl_hero')) {
            return;
        }
        switcher = document.createElement('div');
        switcher.className = 'o_dl_theme_switcher';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'o_dl_theme_toggle';
        btn.setAttribute('aria-haspopup', 'menu');
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = OPTIONS.map(function (o) {
            return '<i class="fa ' + o.icon + ' o_dl_theme_icon o_dl_theme_icon_' + o.value + '" aria-hidden="true"></i>';
        }).join('');

        var menu = document.createElement('div');
        menu.className = 'o_dl_theme_menu';
        menu.setAttribute('role', 'menu');
        menu.hidden = true;
        menu.innerHTML = OPTIONS.map(function (o) {
            return '<button type="button" class="o_dl_theme_option" role="menuitemradio" data-value="' + o.value + '">' +
                '<i class="fa ' + o.icon + '" aria-hidden="true"></i>' +
                '<span>' + o.label + '</span>' +
                '<i class="fa fa-check o_dl_theme_check" aria-hidden="true"></i>' +
                '</button>';
        }).join('');

        btn.addEventListener('click', function () {
            setMenuOpen(menu.hidden);
        });
        menu.addEventListener('click', function (ev) {
            var item = ev.target.closest('.o_dl_theme_option');
            if (!item) {
                return;
            }
            var pref = item.getAttribute('data-value');
            writePreference(pref);
            applyPreference(pref);
            setMenuOpen(false);
            btn.focus();
        });
        document.addEventListener('click', function (ev) {
            if (!menu.hidden && !switcher.contains(ev.target)) {
                setMenuOpen(false);
            }
        });
        document.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape' && !menu.hidden) {
                setMenuOpen(false);
                btn.focus();
            }
        });

        switcher.appendChild(menu);
        switcher.appendChild(btn);
        document.body.appendChild(switcher);
        refreshSwitcher(readPreference());
    }

    // Apply right away (script may run before the body exists).
    applyPreference(readPreference());

    // In 'system' mode, follow OS changes live.
    if (media) {
        var onSystemChange = function () {
            if (readPreference() === 'system') {
                applyPreference('system');
            }
        };
        if (media.addEventListener) {
            media.addEventListener('change', onSystemChange);
        } else if (media.addListener) {
            media.addListener(onSystemChange);
        }
    }

    // Keep several open tabs in sync.
    window.addEventListener('storage', function (ev) {
        if (ev.key === STORAGE_KEY || ev.key === null) {
            applyPreference(readPreference());
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildSwitcher);
    } else {
        buildSwitcher();
    }
})();