(() => {
    const storageKey = "myMoneTheme";
    const schemes = {
        classic: "dark",
        graphite: "dark",
        ocean: "dark",
        forest: "dark",
        plum: "dark",
        contrast: "dark",
        light: "light",
        sand: "light",
        lavender: "light"
    };
    const root = document.documentElement;
    const systemTheme = window.matchMedia?.("(prefers-color-scheme: dark)");

    function isPreference(value) {
        return value === "system" || Object.prototype.hasOwnProperty.call(schemes, value);
    }

    function readPreference() {
        try {
            const value = localStorage.getItem(storageKey);
            return isPreference(value) ? value : "classic";
        } catch {
            return "classic";
        }
    }

    let preference = readPreference();

    function applyTheme() {
        const resolved = preference === "system"
            ? (!systemTheme || systemTheme.matches ? "classic" : "light")
            : preference;
        root.dataset.theme = resolved;
        root.dataset.themePreference = preference;

        const colorScheme = document.querySelector('meta[name="color-scheme"]');
        colorScheme?.setAttribute("content", schemes[resolved]);

        const background = getComputedStyle(root).getPropertyValue("--bg").trim();
        if (/^#[\da-f]{6}$/i.test(background)) {
            document.querySelector('meta[name="theme-color"]')?.setAttribute("content", background);
        }

        document.querySelectorAll('input[name="app-theme"]').forEach(input => {
            input.checked = input.value === preference;
        });
    }

    function setSaveStatus(message) {
        const status = document.getElementById("theme-save-status");
        if (!status) return;
        status.textContent = message;
        status.hidden = !message;
    }

    function storePreference(value) {
        preference = value;
        applyTheme();
        try {
            localStorage.setItem(storageKey, value);
            setSaveStatus("");
        } catch {
            setSaveStatus("Тема застосована до закриття сторінки. Браузер не зберіг налаштування.");
        }
    }

    document.addEventListener("change", event => {
        const target = event.target;
        if (target.matches?.('input[type="radio"][name="app-theme"]') && isPreference(target.value)) {
            storePreference(target.value);
        }
    });

    function followSystemTheme() {
        if (preference === "system") applyTheme();
    }

    if (systemTheme?.addEventListener) systemTheme.addEventListener("change", followSystemTheme);
    else systemTheme?.addListener?.(followSystemTheme);

    window.addEventListener("storage", event => {
        if (event.key === storageKey || event.key === null) {
            preference = readPreference();
            applyTheme();
            setSaveStatus("");
        }
    });

    applyTheme();
    document.addEventListener("DOMContentLoaded", applyTheme, { once: true });
})();