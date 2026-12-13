// dental_lab/static/src/js/dental_lab_theme.js
// "Dark Mode" switch in the portal user dropdown (see views/portal_templates.xml).
//  - Until the user flips the switch, the portal follows the OS light/dark setting (live).
//  - Flipping it stores 'light' or 'dark' in localStorage ('dental_lab_theme') and
//    that choice is kept across pages, reloads and open tabs.
//  - <html data-dl-theme="light|dark"> is also set very early by an inline script in the
//    <head> (views/portal_templates.xml) to avoid a flash of the wrong theme.
(function () {
    var STORAGE_KEY = 'dental_lab_theme';
    var ITEM_SELECTOR = '.o_dl_dark_mode_item';
    var root = document.documentElement;
    var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function readPreference() {
        try {
            var value = window.localStorage.getItem(STORAGE_KEY);
            return value === 'dark' || value === 'light' ? value : null;
        } catch (e) {
            return null;
        }
    }

    function writePreference(value) {
        try {
            window.localStorage.setItem(STORAGE_KEY, value);
        } catch (e) { /* storage unavailable (private mode): choice just won't persist */ }
    }

    function currentTheme() {
        return readPreference() || (media && media.matches ? 'dark' : 'light');
    }

    // Keep every "Dark Mode" row of the page in sync with the active theme.
    function refreshItems() {
        var dark = root.getAttribute('data-dl-theme') === 'dark';
        Array.prototype.forEach.call(document.querySelectorAll(ITEM_SELECTOR), function (item) {
            item.setAttribute('aria-checked', dark ? 'true' : 'false');
            var input = item.querySelector('.o_dl_dark_switch');
            if (input) {
                input.checked = dark;
            }
        });
    }

    function applyTheme(theme) {
        root.setAttribute('data-dl-theme', theme);
        refreshItems();
    }

    function toggle() {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        writePreference(next);
        applyTheme(next);
        // a native checkbox click is reverted after the handler runs: re-sync afterwards
        window.setTimeout(refreshItems, 0);
    }

    // Delegated, so it also works if the dropdown is re-rendered.
    document.addEventListener('click', function (ev) {
        var item = ev.target.closest && ev.target.closest(ITEM_SELECTOR);
        if (item) {
            ev.preventDefault();
            toggle();
        }
    });
    document.addEventListener('keydown', function (ev) {
        if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches(ITEM_SELECTOR)) {
            ev.preventDefault();
            toggle();
        }
    });

    // Follow OS changes live while the user has not chosen explicitly.
    if (media) {
        var onSystemChange = function () {
            if (!readPreference()) {
                applyTheme(currentTheme());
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
            applyTheme(currentTheme());
        }
    });

    applyTheme(currentTheme());
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', refreshItems);
    }
})();