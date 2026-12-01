/* =========================================================

   MY MONE — APP.JS

   Повна логіка застосунку

   ========================================================= */


/* =========================================================

   GLOBAL DATA

   ========================================================= */


/* Безпечний доступ до localStorage (Safari Private, переповнення, зіпсовані дані) */

function safeGet(key) {

    try {

        return localStorage.getItem(key);

    } catch (error) {

        return null;

    }

}


function safeSet(key, value) {

    try {

        localStorage.setItem(key, value);

        return true;

    } catch (error) {

        return false;

    }

}


function loadArray(key) {

    try {

        const value = JSON.parse(safeGet(key));

        return Array.isArray(value) ? value : [];

    } catch (error) {

        return [];

    }

}


function loadNumber(key) {

    const number = Number(safeGet(key));

    return Number.isFinite(number) ? number : 0;

}


let transactions = loadArray("myMoneTransactions");

let budget = loadNumber("myMoneBudget");

let goals = loadArray("myMoneGoals");

let userName = safeGet("myMoneUserName") || "Користувач";

let installments = loadArray("myMoneInstallments");

let customRules = loadArray("myMoneRules");

let selectedInstallmentBank = "";

let editingTransactionId = null;

let selectedGoalId = null;


let analyticsDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

let analyticsMode = "expense";

let selectedAnalyticsDay = null;

let comparisonMonths = null;


let currentTransactionType = "all";

let currentCategoryFilter = "all";


let selectedAnalyticsCategory = null;



/* =========================================================

   CONSTANTS

   ========================================================= */


const MONTHS = [

    "Січень",

    "Лютий",

    "Березень",

    "Квітень",

    "Травень",

    "Червень",

    "Липень",

    "Серпень",

    "Вересень",

    "Жовтень",

    "Листопад",

    "Грудень"

];


const SHORT_MONTHS = [

    "Січ",

    "Лют",

    "Бер",

    "Кві",

    "Тра",

    "Чер",

    "Лип",

    "Сер",

    "Вер",

    "Жов",

    "Лис",

    "Гру"

];



/* =========================================================

   CATEGORIES

   ========================================================= */


const categories = {

    "Інше": {

        icon: "📦",

        saving: "Середній",

        savingClass: "medium",

        subcategories: {

            "Інше": "📦"

        }

    },

    "Транспорт": {

        icon: "🚍",

        saving: "Середній",

        savingClass: "medium",

        subcategories: {

            "Таксі": "🚕",

            "Автобус": "🚌",

            "Тролейбус": "🚎",

            "Маршрутка": "🚐",

            "Потяг": "🚆",

            "Метро": "🚇"

        }

    },


    "Одяг": {

        icon: "👕",

        saving: "Середній",

        savingClass: "medium",

        subcategories: {

            "Футболки": "👕",

            "Сорочки": "👔",

            "Джинси": "👖",

            "Штани": "👖",

            "Куртки": "🧥",

            "Взуття": "👟",

            "Аксесуари": "🧢"

        }

    },


    "Їжа": {

        icon: "🍔",

        saving: "Низький",

        savingClass: "low",

        subcategories: {

            "Продукти": "🛒",

            "Кафе": "☕",

            "Ресторан": "🍽️",

            "Доставка": "🛵",

            "Фастфуд": "🍔"

        }

    },


    "Стіки": {

        icon: "🚬",

        saving: "Високий",

        savingClass: "high",

        subcategories: {

            "Стіки": "🚬"

        }

    },


    "Покупки": {

        icon: "🛍️",

        saving: "Середній",

        savingClass: "medium",

        subcategories: {

            "Техніка": "💻",

            "Електроніка": "📱",

            "Косметика": "🧴",

            "Товари для дому": "🏠"

        }

    },


    "Розваги": {

        icon: "🎮",

        saving: "Високий",

        savingClass: "high",

        subcategories: {

            "Ігри": "🎮",

            "Кіно": "🎬",

            "Підписки": "📺",

            "Концерти": "🎵"

        }

    },


    "Дім": {

        icon: "🏠",

        saving: "Середній",

        savingClass: "medium",

        subcategories: {

            "Комунальні": "💡",

            "Побутова хімія": "🧹",

            "Ремонт": "🔨",

            "Меблі": "🛋️",

            "Техніка": "🧊"

        }

    }

};



/* =========================================================

   KEYWORDS

   ========================================================= */


const categoryRules = [

    {

        category: "Транспорт",

        subcategory: "Таксі",

        keywords: [

            "таксі",

            "такси",

            "taxi",

            "uber",

            "bolt"

        ]

    },


    {

        category: "Транспорт",

        subcategory: "Автобус",

        keywords: [

            "автобус",

            "bus"

        ]

    },


    {

        category: "Транспорт",

        subcategory: "Тролейбус",

        keywords: [

            "тролейбус"

        ]

    },


    {

        category: "Транспорт",

        subcategory: "Маршрутка",

        keywords: [

            "маршрутка"

        ]

    },


    {

        category: "Транспорт",

        subcategory: "Потяг",

        keywords: [

            "потяг",

            "поїзд",

            "залізниц",

            "укрзалізниц"

        ]

    },


    {

        category: "Транспорт",

        subcategory: "Метро",

        keywords: [

            "метро"

        ]

    },


    {

        category: "Одяг",

        subcategory: "Футболки",

        keywords: [

            "футболка",

            "футболки",

            "майка",

            "майки"

        ]

    },


    {

        category: "Одяг",

        subcategory: "Сорочки",

        keywords: [

            "сорочка",

            "сорочки"

        ]

    },


    {

        category: "Одяг",

        subcategory: "Джинси",

        keywords: [

            "джинси",

            "джинси"

        ]

    },


    {

        category: "Одяг",

        subcategory: "Штани",

        keywords: [

            "штани",

            "брюки"

        ]

    },


    {

        category: "Одяг",

        subcategory: "Куртки",

        keywords: [

            "куртка",

            "куртки",

            "пальто",

            "пуховик"

        ]

    },


    {

        category: "Одяг",

        subcategory: "Взуття",

        keywords: [

            "кросівки",

            "кроссовки",

            "взуття",

            "черевики",

            "туфлі",

            "ботинки"

        ]

    },


    {

        category: "Одяг",

        subcategory: "Аксесуари",

        keywords: [

            "ремінь",

            "ремень",

            "шапка",

            "кепка",

            "сумка",

            "рюкзак",

            "гаманець",

            "окуляри"

        ]

    },


    {

        category: "Їжа",

        subcategory: "Продукти",

        keywords: [

            "прод",

            "продукти",

            "їжа",

            "їжу",

            "харчі",

            "атб",

            "сільпо",

            "silpo",

            "novus",

            "новус",

            "сімі",

            "сими",

            "велмарт",

            "welmart",

            "хліб",

            "молоко",

            "сир",

            "м'ясо",

            "мясо",

            "овочі",

            "фрукти"

        ]

    },


    {

        category: "Їжа",

        subcategory: "Кафе",

        keywords: [

            "кафе",

            "кав'ярня",

            "кавярня",

            "кава",

            "лате",

            "капучино"

        ]

    },


    {

        category: "Їжа",

        subcategory: "Ресторан",

        keywords: [

            "ресторан",

            "рестик",

            "бар"

        ]

    },


    {

        category: "Їжа",

        subcategory: "Доставка",

        keywords: [

            "доставка",

            "glovo",

            "bolt food",

            "ракета"

        ]

    },


    {

        category: "Їжа",

        subcategory: "Фастфуд",

        keywords: [

            "макдональдс",

            "макдоналдс",

            "mcdonald",

            "kfc",

            "бургер",

            "шаурма",

            "донер",

            "піца",

            "піцa"

        ]

    },


    {

        category: "Стіки",

        subcategory: "Стіки",

        keywords: [

            "стіки",

            "стік",

            "heets",

            "terea",

            "тереа"

        ]

    },


    {

        category: "Покупки",

        subcategory: "Техніка",

        keywords: [

            "ноутбук",

            "ноут",

            "комп'ютер",

            "компютер",

            "пк",

            "телевізор",

            "телевізор",

            "монітор",

            "кондиціонер"

        ]

    },


    {

        category: "Покупки",

        subcategory: "Електроніка",

        keywords: [

            "айфон",

            "iphone",

            "телефон",

            "смартфон",

            "samsung",

            "ipad",

            "планшет",

            "навушники",

            "airpods",

            "зарядка",

            "кабель",

            "powerbank"

        ]

    },


    {

        category: "Покупки",

        subcategory: "Косметика",

        keywords: [

            "косметика",

            "парфуми",

            "парфюм",

            "духи",

            "крем",

            "шампунь",

            "гель"

        ]

    },


    {

        category: "Покупки",

        subcategory: "Товари для дому",

        keywords: [

            "для дому",

            "посуд",

            "тарілка",

            "чашка",

            "лампа",

            "рушник"

        ]

    },


    {

        category: "Розваги",

        subcategory: "Ігри",

        keywords: [

            "гра",

            "ігри",

            "steam",

            "playstation",

            "xbox",

            "ps5",

            "ps4"

        ]

    },


    {

        category: "Розваги",

        subcategory: "Кіно",

        keywords: [

            "кіно",

            "cinema",

            "фільм",

            "сеанс"

        ]

    },


    {

        category: "Розваги",

        subcategory: "Підписки",

        keywords: [

            "netflix",

            "spotify",

            "youtube premium",

            "підписка",

            "підписки",

            "discord nitro"

        ]

    },


    {

        category: "Розваги",

        subcategory: "Концерти",

        keywords: [

            "концерт",

            "концерти",

            "фестиваль"

        ]

    },


    {

        category: "Дім",

        subcategory: "Комунальні",

        keywords: [

            "комуналка",

            "комунальні",

            "світло",

            "газ",

            "вода",

            "опалення",

            "електроенергія"

        ]

    },


    {

        category: "Дім",

        subcategory: "Побутова хімія",

        keywords: [

            "порошок",

            "пральний порошок",

            "миючий",

            "мийний",

            "хімія",

            "побутова хімія"

        ]

    },


    {

        category: "Дім",

        subcategory: "Ремонт",

        keywords: [

            "ремонт",

            "фарба",

            "інструмент",

            "дриль",

            "шуруповерт",

            "цвяхи"

        ]

    },


    {

        category: "Дім",

        subcategory: "Меблі",

        keywords: [

            "меблі",

            "диван",

            "ліжко",

            "стіл",

            "стілець",

            "шафа",

            "матрац"

        ]

    },


    {

        category: "Дім",

        subcategory: "Техніка",

        keywords: [

            "холодильник",

            "пральна машина",

            "посудомийка",

            "мікрохвильовка",

            "мікрохвильова",

            "духовка",

            "пилосос",

            "морозильник"

        ]

    }

];



/* =========================================================

   HELPERS

   ========================================================= */


function $(id) {

    return document.getElementById(id);

}


function formatMoney(value) {

    const number = Number(value) || 0;


    return new Intl.NumberFormat("uk-UA", {

        minimumFractionDigits: 0,

        maximumFractionDigits: 2

    }).format(number) + " ₴";

}


function normalizeText(text) {

    return String(text || "")

        .toLowerCase()

        .trim()

        .replace(/[.,!?;:()[\]{}"'’ʼ`]/g, " ")

        .replace(/\s+/g, " ");

}


function saveData() {

    const ok = [

        safeSet("myMoneTransactions", JSON.stringify(transactions)),

        safeSet("myMoneBudget", String(budget)),

        safeSet("myMoneGoals", JSON.stringify(goals)),

        safeSet("myMoneUserName", userName),

        safeSet("myMoneInstallments", JSON.stringify(installments)),

        safeSet("myMoneRules", JSON.stringify(customRules))

    ].every(Boolean);


    if (!ok) {

        showToast("⚠️", "Не вдалося зберегти дані на цьому пристрої");

    }


    return ok;

}


function cleanId(value) {

    return String(value || "").replace(/[^\w.\-]/g, "_");

}


function parseAmount(value) {

    const number = Number(

        String(value || "")

            .replace(/\s/g, "")

            .replace(",", ".")

    );


    return Number.isFinite(number)

        ? Math.round(number * 100) / 100

        : 0;

}


function sumAmount(list) {

    return list.reduce(

        (sum, item) => sum + Number(item.amount || 0),

        0

    );

}


function generateId() {

    return Date.now() + Math.random().toString(16).slice(2);

}


function getTodayISO() {

    const date = new Date();


    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");


    return `${year}-${month}-${day}`;

}


function parseDate(value) {

    if (!value) return new Date();


    if (typeof value === "string") {

        const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);


        if (match) {

            return new Date(

                Number(match[1]),

                Number(match[2]) - 1,

                Number(match[3])

            );

        }

    }


    const date = new Date(value);


    if (Number.isNaN(date.getTime())) {

        return new Date();

    }


    return date;

}


function formatDate(value) {

    const date = parseDate(value);


    return date.toLocaleDateString("uk-UA", {

        day: "2-digit",

        month: "2-digit",

        year: "numeric"

    });

}


function getMonthKey(date = new Date()) {

    return `${date.getFullYear()}-${String(

        date.getMonth() + 1

    ).padStart(2, "0")}`;

}


function getMonthKeyFromString(value) {

    const date = parseDate(value);

    return getMonthKey(date);

}


function isSameMonth(dateValue, year, month) {

    const date = parseDate(dateValue);


    return (

        date.getFullYear() === year &&

        date.getMonth() === month

    );

}


function getExpenses() {

    return transactions.filter(

        transaction =>

            transaction.type === "expense" &&

            !transaction.deleted

    );

}


function getIncomeTransactions() {

    return transactions.filter(

        transaction =>

            transaction.type === "income" &&

            !transaction.deleted

    );

}



/* =========================================================

   MIGRATION

   ========================================================= */


function migrateData() {

    let changed = false;

    const cleaned = [];


    customRules = customRules.filter(

        rule =>

            rule &&

            typeof rule.key === "string" &&

            rule.key &&

            categories[rule.category] &&

            categories[rule.category].subcategories[rule.subcategory] !== undefined

    );


    transactions.forEach(transaction => {

        if (!transaction || typeof transaction !== "object") {

            changed = true;

            return;

        }


        const item = { ...transaction };


        if (item.type !== "income" && item.type !== "expense") {

            changed = true;

            return;

        }


        item.amount = Number(item.amount);


        if (!Number.isFinite(item.amount) || item.amount <= 0 || item.deleted) {

            changed = true;

            return;

        }


        if (item.category === "Автомобіль") {

            item.category = "Транспорт";

            item.subcategory = item.subcategory || "Інше";

            changed = true;

        }


        if (item.store) {

            delete item.store;

            changed = true;

        }


        const id = item.id ? cleanId(item.id) : generateId();


        if (id !== item.id) {

            item.id = id;

            changed = true;

        }


        if (item.installmentId) {

            const linked = cleanId(item.installmentId);


            if (linked !== item.installmentId) {

                item.installmentId = linked;

                changed = true;

            }

        }


        if (!item.date || Number.isNaN(new Date(item.date).getTime())) {

            item.date = new Date().toISOString();

            changed = true;

        }


        if (item.type === "expense" && !categories[item.category]) {

            item.subcategory = item.subcategory || "Інше";

            item.category = "Інше";

            changed = true;

        }


        cleaned.push(item);

    });


    transactions = cleaned;


    /* Старі версії зберігали загальний дохід окремим числом.

       Тепер дохід рахується з операцій — переносимо різницю. */

    const legacyIncome = loadNumber("myMoneIncome");


    if (legacyIncome > 0) {

        const known = sumAmount(

            transactions.filter(item => item.type === "income")

        );

        const difference = legacyIncome - known;


        if (difference > 0.009) {

            const now = new Date().toISOString();


            transactions.push({

                id: generateId(),

                type: "income",

                amount: Math.round(difference * 100) / 100,

                description: "Баланс зі старої версії",

                date: now,

                createdAt: now

            });

        }


        safeSet("myMoneIncome", "0");

        changed = true;

    }


    const installmentsBefore = JSON.stringify(installments);


    installments = installments

        .filter(item => item && typeof item === "object")

        .map(item => {

            const result = { ...item };

            result.id = cleanId(result.id) || generateId();

            result.amount = Number(result.amount) || 0;

            result.term = Math.max(Number(result.term) || 1, 1);

            result.monthlyPayment =

                Number(result.monthlyPayment) ||

                result.amount / result.term;

            result.paidMonths = Number(result.paidMonths) || 0;

            result.description = String(result.description || "Покупка");


            if (!Array.isArray(result.payments)) {

                result.payments = [];

            }


            if (!categories[result.category]) {

                result.subcategory = result.subcategory || "Інше";

                result.category = "Інше";

            }


            return result;

        });


    const goalsBefore = JSON.stringify(goals);


    goals = goals

        .filter(item => item && typeof item === "object")

        .map(item => ({

            ...item,

            id: cleanId(item.id) || generateId(),

            name: String(item.name || "Ціль"),

            target: Number(item.target) || 0,

            current: Number(item.current) || 0

        }));


    if (

        changed ||

        installmentsBefore !== JSON.stringify(installments) ||

        goalsBefore !== JSON.stringify(goals)

    ) {

        saveData();

    }

}


/* =========================================================

   CATEGORY DETECTION

   ========================================================= */


let categoryKeywordIndex = null;


function buildKeywordIndex() {

    const list = [];


    categoryRules.forEach(rule => {

        rule.keywords.forEach(keyword => {

            const kw = normalizeText(keyword);


            if (!kw) return;


            /* "футболка" → також ловить "футболку", "футболки" */

            const stem =

                kw.length >= 5 && /[аяиіую]$/.test(kw)

                    ? kw.slice(0, -1)

                    : kw;


            list.push({ kw, stem, rule });

        });

    });


    /* Довші ключові слова мають пріоритет ("bolt food" над "bolt") */

    list.sort((a, b) => b.kw.length - a.kw.length);


    categoryKeywordIndex = list;

}


function keywordMatches(text, entry) {

    const padded = ` ${text} `;


    if (entry.kw.length <= 3) {

        return padded.includes(` ${entry.kw} `);

    }


    return padded.includes(` ${entry.stem}`);

}


function findCustomRule(text) {

    const padded = ` ${text} `;

    let best = null;


    customRules.forEach(rule => {

        if (padded.includes(` ${rule.key} `)) {

            if (!best || rule.key.length > best.key.length) {

                best = rule;

            }

        }

    });


    return best;

}


function saveCustomRule(description, category, subcategory) {

    const key = normalizeText(description);


    if (!key || key.length < 2) return;


    customRules = customRules.filter(rule => rule.key !== key);

    customRules.unshift({ key, category, subcategory });


    if (customRules.length > 300) {

        customRules.length = 300;

    }

}


function categoryOptionsHTML(includeAuto) {

    let html = includeAuto

        ? '<option value="">🤖 Автоматично</option>'

        : "";


    Object.entries(categories).forEach(([category, info]) => {

        html += `<optgroup label="${escapeAttribute(category)}">`;


        Object.entries(info.subcategories).forEach(([sub, icon]) => {

            html += `<option value="${escapeAttribute(category)}|${escapeAttribute(sub)}">${icon} ${escapeHTML(sub)}</option>`;

        });


        html += "</optgroup>";

    });


    return html;

}


function fillCategorySelects() {

    if ($("expense-category-select")) {

        $("expense-category-select").innerHTML = categoryOptionsHTML(true);

    }


    if ($("edit-category-select")) {

        $("edit-category-select").innerHTML = categoryOptionsHTML(false);

    }

}


function parseCategoryValue(value) {

    const [category, subcategory] = String(value || "").split("|");


    if (

        categories[category] &&

        categories[category].subcategories[subcategory] !== undefined

    ) {

        return {

            category,

            subcategory,

            icon: getCategoryIcon(category, subcategory),

            matched: true

        };

    }


    return null;

}


function detectCategory(description) {

    const text = normalizeText(description);


    if (!text) {

        return null;

    }


    const rule = findCustomRule(text);


    if (rule) {

        return {

            category: rule.category,

            subcategory: rule.subcategory,

            icon: getCategoryIcon(rule.category, rule.subcategory),

            matched: true,

            source: "rule"

        };

    }


    if (!categoryKeywordIndex) {

        buildKeywordIndex();

    }


    for (const entry of categoryKeywordIndex) {

        if (keywordMatches(text, entry)) {

            return {

                category: entry.rule.category,

                subcategory: entry.rule.subcategory,

                icon: getCategoryIcon(

                    entry.rule.category,

                    entry.rule.subcategory

                ),

                matched: true

            };

        }

    }


    return null;

}


function detectCategoryOrDefault(description) {

    return detectCategory(description) || {

        category: "Інше",

        subcategory: "Інше",

        icon: getCategoryIcon("Інше", "Інше"),

        matched: false

    };

}


/* =========================================================

   CATEGORY ICON

   ========================================================= */


function getCategoryIcon(category, subcategory = "") {

    if (

        categories[category] &&

        categories[category].subcategories &&

        categories[category].subcategories[subcategory]

    ) {

        return categories[category].subcategories[subcategory];

    }


    return categories[category]?.icon || "💰";

}



/* =========================================================

   PREDICTION

   ========================================================= */


let expensePickerCategory = "";

function toggleExpenseCategoryPicker(force) {

    const picker = $("expense-category-picker");

    if (!picker) return;

    const open = typeof force === "boolean" ? force : picker.hidden;

    picker.hidden = !open;

    $("expense-change-category")?.setAttribute("aria-expanded", String(open));

    if (open) {

        const manual = parseCategoryValue($("expense-category-select")?.value);

        const auto = detectCategoryOrDefault(getOperationDraft().description);

        expensePickerCategory = manual?.category || auto.category || "Інше";

        renderExpenseCategoryPicker();

        picker.scrollIntoView({ behavior: "smooth", block: "nearest" });

    }

}


function renderExpenseCategoryPicker() {

    const main = $("expense-main-categories");

    const sub = $("expense-subcategory-chips");

    if (!main || !sub) return;


    const selected = parseCategoryValue($("expense-category-select")?.value);

    main.replaceChildren(...Object.entries(categories).map(([name, info]) => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "expense-main-chip" + (expensePickerCategory === name ? " active" : "");

        button.textContent = `${info.icon} ${name}`;

        button.setAttribute("aria-pressed", String(expensePickerCategory === name));

        button.addEventListener("click", () => chooseExpenseMainCategory(name));

        return button;

    }));


    const subs = categories[expensePickerCategory]?.subcategories || {};

    sub.replaceChildren(...Object.entries(subs).map(([name, icon]) => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "expense-sub-chip" + (

            selected?.category === expensePickerCategory && selected.subcategory === name

                ? " active" : ""

        );

        button.textContent = `${icon} ${name}`;

        button.setAttribute("aria-pressed", String(

            selected?.category === expensePickerCategory && selected.subcategory === name

        ));

        button.addEventListener("click", () => chooseExpenseSubcategory(name));

        return button;

    }));

}


function chooseExpenseMainCategory(category) {

    if (!categories[category]) return;

    expensePickerCategory = category;

    const auto = detectCategoryOrDefault(getOperationDraft().description);

    const subcategories = Object.keys(categories[category].subcategories);

    const defaultSub = auto.category === category && subcategories.includes(auto.subcategory)

        ? auto.subcategory : subcategories[0];

    chooseExpenseSubcategory(defaultSub);

}


function chooseExpenseSubcategory(subcategory) {

    if (categories[expensePickerCategory]?.subcategories[subcategory] === undefined) return;

    $("expense-category-select").value = `${expensePickerCategory}|${subcategory}`;

    renderExpenseCategoryPicker();

    predictExpense();

}


function resetExpenseCategory() {

    const select = $("expense-category-select");

    if (select) select.value = "";

    expensePickerCategory = detectCategoryOrDefault(getOperationDraft().description).category;

    renderExpenseCategoryPicker();

    toggleExpenseCategoryPicker(false);

    predictExpense();

}


function predictExpense(description = getOperationDraft().description) {

    const prediction = $("expense-prediction");

    const resultEl = $("expense-prediction-result");

    const title = $("expense-prediction-title");

    const hint = $("expense-prediction-saving");

    if (!prediction || !resultEl || !title || !hint) return;


    const manual = parseCategoryValue($("expense-category-select")?.value);

    if (!description && !manual) {

        prediction.classList.remove("active", "needs-choice");

        $("expense-change-category")?.setAttribute("aria-expanded", "false");

        return;

    }

    const selected = manual || detectCategoryOrDefault(description);

    const matched = Boolean(manual || selected.matched);

    prediction.classList.toggle("needs-choice", !matched);

    prediction.classList.add("active");

    title.textContent = manual ? "✓ Обрано вручну" : selected.source === "rule"

        ? "✓ Запам’ятали твій вибір" : selected.matched

            ? "✓ Категорію підібрано" : "? Категорію не впізнали";

    resultEl.textContent = `${selected.icon} ${selected.category} → ${selected.subcategory}`;

    hint.textContent = manual

        ? "Можна зберегти цей вибір для наступних витрат із такою назвою."

        : selected.matched ? "Можеш зберігати — або натиснути «Змінити»."

            : "Якщо це не «Інше», натисни «Змінити» та обери правильну категорію.";

}


/* =========================================================

   PAGE NAVIGATION

   ========================================================= */


function showPage(page) {

    document.querySelectorAll(".page").forEach(element => {

        element.classList.remove("active");

    });


    const target = $(`page-${page}`);


    if (target) {

        target.classList.add("active");

    }


    document.querySelectorAll(".nav-item").forEach(item => {

        item.classList.remove("active");


        if (item.dataset.page === page) {

            item.classList.add("active");

        }

    });


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });


    if (page === "settings") {

        renderSettings();

        renderSettingsExtras();

    }


    if (page === "home") {

        renderHome();

    }


    if (page === "transactions") {

        renderTransactions();

    }


    if (page === "installments") {

        renderInstallments();

    }


    if (page === "budget") {

        renderBudgetPage();

        renderGoals();

    }

}



/* =========================================================

   HOME

   ========================================================= */


function getMonthExpenses(date = new Date()) {

    return getExpensesForMonth(date.getFullYear(), date.getMonth());

}


function getMonthIncome(date = new Date()) {

    return getIncomeTransactions().filter(item =>

        isSameMonth(item.date, date.getFullYear(), date.getMonth())

    );

}


function applyBudgetProgress(element, percent) {

    if (!element) return;


    element.style.width = `${Math.min(percent, 100)}%`;

    element.classList.remove("warning", "danger");


    if (percent >= 100) {

        element.classList.add("danger");

    } else if (percent >= 80) {

        element.classList.add("warning");

    }

}


function renderHome() {

    const now = new Date();

    const monthIncome = sumAmount(getMonthIncome(now));

    const monthExpenses = sumAmount(getMonthExpenses(now));

    const balance = monthIncome - monthExpenses;


    if ($("header-name")) {

        $("header-name").textContent = userName;

    }


    if ($("balance-value")) {

        $("balance-value").textContent = formatMoney(balance);

    }


    if ($("home-income")) {

        $("home-income").textContent = formatMoney(monthIncome);

    }


    if ($("home-expenses")) {

        $("home-expenses").textContent = formatMoney(monthExpenses);

    }


    renderAnalytics();
    renderHomeBudget();

    renderRecentTransactions();

    renderBackupBanner();

}


/* =========================================================

   HOME BUDGET (поточний місяць)

   ========================================================= */


function renderHomeBudget() {

    const spent = sumAmount(getMonthExpenses());

    const percent = budget > 0 ? (spent / budget) * 100 : 0;


    if ($("home-budget")) {

        $("home-budget").textContent = formatMoney(budget);

    }


    if ($("home-budget-percent")) {

        $("home-budget-percent").textContent = `${Math.round(percent)}%`;

        $("home-budget-percent").style.color =

            percent >= 100 ? "var(--red)"

            : percent >= 80 ? "var(--orange)"

            : "";

    }


    applyBudgetProgress($("home-budget-progress"), percent);


    if ($("home-budget-spent")) {

        $("home-budget-spent").textContent = formatMoney(spent);

    }


    if ($("home-budget-left")) {

        $("home-budget-left").textContent =

            budget > 0 ? formatMoney(budget - spent) : "—";

    }

}


/* =========================================================

   RECENT TRANSACTIONS

   ========================================================= */


function renderRecentTransactions() {

    const container = $("home-transactions");


    if (!container) return;


    const list = [...transactions]

        .filter(item => !item.deleted)

        .sort(

            (a, b) =>

                parseDate(b.date) - parseDate(a.date)

        )

        .slice(0, 5);


    if (!list.length) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">💸</div>

                <div class="empty-title">

                    Поки що немає операцій

                </div>

                <div class="empty-description">

                    Додай першу витрату або дохід

                </div>

            </div>

        `;

        return;

    }


    container.innerHTML = list

        .map(transactionHTML)

        .join("");

}



/* =========================================================

   TRANSACTION HTML

   ========================================================= */


function transactionHTML(transaction) {

    const isIncome = transaction.type === "income";


    const icon = isIncome

        ? "💰"

        : getCategoryIcon(

            transaction.category,

            transaction.subcategory

        );


    const categoryText = isIncome

        ? "Дохід"

        : `${transaction.category || "Інше"} → ${transaction.subcategory || ""}`;


    const amount = Number(transaction.amount || 0);


    return `

        <div

            class="transaction-card"

            onclick="openTransactionDetails('${escapeAttribute(transaction.id)}')"

        >

            <div class="transaction-icon">

                ${icon}

            </div>


            <div class="transaction-info">

                <div class="transaction-title">

                    ${escapeHTML(

                        transaction.description ||

                        (isIncome ? "Дохід" : "Витрата")

                    )}

                </div>


                <div class="transaction-category">

                    ${escapeHTML(categoryText)}

                </div>


                <div class="transaction-date">

                    ${formatDate(transaction.date)}

                </div>

            </div>


            <div class="transaction-amount ${isIncome ? "income" : "expense"}">

                ${isIncome ? "+" : "-"}${formatMoney(amount)}

            </div>

        </div>

    `;

}



/* =========================================================

   ESCAPE HTML

   ========================================================= */


function escapeHTML(value) {

    return String(value || "")

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}



/* =========================================================

   EXPENSE MODAL

   ========================================================= */


function buildDateFromInput(value) {

    const now = new Date();


    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {

        return now.toISOString();

    }


    if (value === toDateInputValue(now)) {

        return now.toISOString();

    }


    const [year, month, day] = value.split("-").map(Number);


    return new Date(

        year,

        month - 1,

        day,

        now.getHours(),

        now.getMinutes(),

        now.getSeconds()

    ).toISOString();

}


const operationAmountPattern = /^(?<sign>[+−-])?\s*(?:(?<currencyBefore>₴|грн\.?)\s*)?(?<number>(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,]\d{1,2})?)(?:\s*(?<currencyAfter>₴|грн\.?))?$/iu;

function parseOperationAmount(value) {
    const invalid = { amount: 0, sign: "" };
    const match = value.trim().match(operationAmountPattern);
    if (!match) return invalid;

    const { sign, currencyBefore, currencyAfter, number } = match.groups;
    if (currencyBefore && currencyAfter) return invalid;

    const [whole, fraction = ""] = number.replace(/\s/g, "").split(/[.,]/);
    const cents = Number(whole + fraction.padEnd(2, "0"));
    const amount = parseAmount(number);
    if (!Number.isSafeInteger(cents) || cents <= 0 || Math.round(amount * 100) !== cents) {
        return invalid;
    }

    return { amount, sign };
}

function inferOperationType(description) {
    const text = normalizeText(description)
        .replace(/(^|[^\p{L}\p{N}])з\s*(?:\/\s*)?п(?=$|[^\p{L}\p{N}])/gu, "$1зп")
        .match(/[\p{L}\p{M}\p{N}]+/gu)?.join(" ") || "";

    if (/^зароби(?:в|л[аи])(?: |$)/.test(text)) {
        return "income";
    }
    if (/^(?:мені (?:повернули|переказали|заплатили|виплатили)|(?:повернув|повернула|повернули|переказав|переказала|переказали|заплатили|виплатили) мені)(?: |$)/.test(text)) {
        return "income";
    }

    const receipt = /^(?:отримав|отримала|отримали|надійшов|надійшла|надійшли) /;
    const label = text.replace(receipt, "").replace(/^(?:моя|моє|мій) /, "");
    const payroll = /^(?:зп|зарплат[аиу]|зарплатн[яію]|заробітн[ау] плат[ау])(?: |$)/;
    if (payroll.test(label)) {
        const recipient = /(?:^| )(?:працівник(?:у|ові|ам)|працівниці|співробітник(?:у|ові|ам)|співробітниці|персоналу|команді|для (?:працівника|співробітника|персоналу|команди))(?: |$)/;
        return recipient.test(label) && !receipt.test(text) ? "expense" : "income";
    }
    if (/^(?:доходи?|дохід|надходження|стипенді[яїю]|пенсі[яїю]|премі[яїю]|кешбек|дивіденди|гонорар|підробіток)(?: |$)/.test(label)) {
        return "income";
    }
    if (receipt.test(text) && /^(?:гроші|кошти|переказ|оплату|виплату|повернення боргу|повернення коштів)(?: |$)/.test(label)) {
        return "income";
    }

    return "expense";
}

function getOperationDraft() {
    const { amount, sign } = parseOperationAmount($("operation-amount").value);
    const description = $("operation-description").value.trim();
    const override = $("operation-type").value;
    const inferredType = sign ? (sign === "+" ? "income" : "expense") : inferOperationType(description);
    return { amount, description, type: override === "auto" ? inferredType : override };
}

function openAddOperationModal() {
    $("operation-amount").value = "";
    $("operation-description").value = "";
    $("operation-type").value = "auto";
    $("operation-date").value = toDateInputValue(new Date());
    $("operation-details").open = false;
    $("expense-category-select").value = "";
    $("expense-remember-rule").checked = true;
    toggleExpenseCategoryPicker(false);
    $("expense-installment").checked = false;
    $("installment-term").value = "";
    selectedInstallmentBank = "";
    $("add-operation-modal").querySelectorAll(".bank-option.active").forEach(button => {
        button.classList.remove("active");
    });
    toggleInstallmentFields();
    updateOperationPreview();
    openModal("add-operation-modal");
}

function updateOperationPreview() {
    const draft = getOperationDraft();
    const hasDescription = Boolean(draft.description);
    const isIncome = draft.type === "income";

    $("operation-error").hidden = true;
    $("operation-error").textContent = "";
    $("operation-amount").removeAttribute("aria-invalid");
    $("operation-description").removeAttribute("aria-invalid");
    $("operation-preview").hidden = !hasDescription;
    $("operation-preview").dataset.type = draft.type;
    $("operation-preview-type").textContent = isIncome ? "Дохід" : "Витрата";
    $("operation-preview-amount").textContent = draft.amount > 0 ? formatMoney(draft.amount) : "—";
    $("operation-preview-description").textContent = draft.description;
    $("operation-expense-options").hidden = !hasDescription || isIncome;
    $("operation-submit").textContent = !hasDescription ? "Додати операцію"
        : isIncome ? "Додати дохід" : "Додати витрату";

    if (hasDescription && !isIncome) {
        predictExpense(draft.description);
        if ($("expense-installment").checked) updateInstallmentPreview(draft.amount);
    }
}

function showOperationInputError(inputId, message) {
    const error = $("operation-error");
    error.textContent = message;
    error.hidden = false;
    const input = $(inputId);
    input.setAttribute("aria-invalid", "true");
    input.focus();
}

function rememberExpenseCategory(description) {
    if (!$("expense-remember-rule").checked) return true;
    const manual = parseCategoryValue($("expense-category-select").value);
    const auto = detectCategoryOrDefault(description);
    if (!manual || (manual.category === auto.category && manual.subcategory === auto.subcategory)) {
        return true;
    }

    const previousRules = customRules;
    saveCustomRule(description, manual.category, manual.subcategory);
    if (safeSet("myMoneRules", JSON.stringify(customRules))) return true;
    customRules = previousRules;
    return false;
}

function showOperationStorageError() {
    const error = $("operation-error");
    error.textContent = "Не вдалося зберегти дані на цьому пристрої.";
    error.hidden = false;
}

function storeNewOperationItem(items, key, item) {
    items.push(item);
    if (safeSet(key, JSON.stringify(items))) return true;

    items.pop();
    showOperationStorageError();
    return false;
}

function finishNewOperation(message, categoryRemembered = true) {
    closeModal("add-operation-modal");
    renderAll();
    if (categoryRemembered) showToast("✓", message);
    else showToast("⚠️", `${message}. Правило категорії не збережено.`);
}

function saveOperation(event) {
    event.preventDefault();
    if (!$("add-operation-modal").classList.contains("active")) return;
    const { amount, description, type } = getOperationDraft();

    if (amount <= 0) {
        showOperationInputError("operation-amount", "Введи суму більшу за нуль. Наприклад, 200 або 200,50.");
        return;
    }
    if (!description) {
        showOperationInputError("operation-description", "Введи опис операції. Наприклад, таксі або зп.");
        return;
    }

    const dateInput = $("operation-date");
    if (!dateInput.validity.valid) {
        $("operation-details").open = true;
        dateInput.reportValidity();
        return;
    }
    const date = buildDateFromInput(dateInput.value);
    const transaction = {
        id: generateId(),
        type,
        amount,
        description,
        date,
        createdAt: new Date().toISOString()
    };

    if (type === "expense") {
        const category = parseCategoryValue($("expense-category-select").value) || detectCategoryOrDefault(description);
        if ($("expense-installment").checked) {
            saveInstallmentPurchase(amount, description, category, date);
            return;
        }
        transaction.category = category.category;
        transaction.subcategory = category.subcategory;
    }

    if (!storeNewOperationItem(transactions, "myMoneTransactions", transaction)) return;
    const remembered = type !== "expense" || rememberExpenseCategory(description);
    const message = type === "income" ? "Дохід додано" : "Витрату додано";
    finishNewOperation(`${message} · ${formatMoney(amount)}`, remembered);
}

/* =========================================================

   INSTALLMENT TOGGLE

   ========================================================= */


function toggleInstallmentFields() {

    const checkbox = $("expense-installment");

    const fields = $("installment-fields");


    if (!checkbox || !fields) return;


    if (checkbox.checked) {

        fields.classList.add("active");

        updateInstallmentPreview();

    } else {

        fields.classList.remove("active");

    }

}



/* =========================================================

   SELECT BANK

   ========================================================= */


function selectInstallmentBank(bank) {

    selectedInstallmentBank = bank;


    document.querySelectorAll(".bank-option").forEach(option => {

        option.classList.remove("active");

    });


    const selected = document.querySelector(

        `.bank-option[data-bank="${bank}"]`

    );


    if (selected) {

        selected.classList.add("active");

    }


    updateInstallmentPreview();

}



/* =========================================================

   INSTALLMENT PREVIEW

   ========================================================= */


function installmentPaymentAmount(amount, term) {
    return Math.round((amount / term) * 100) / 100;
}

function recordsFirstInstallmentPayment(bank) {
    return Boolean(bank) && bank !== "pumb";
}

function updateInstallmentPreview(amount = getOperationDraft().amount) {
    const term = Number($("installment-term")?.value || 0);
    const payment = term >= 2 ? installmentPaymentAmount(amount, term) : 0;
    if ($("installment-monthly-payment")) {
        $("installment-monthly-payment").textContent = payment > 0 ? formatMoney(payment) : "—";
    }
    if ($("installment-preview")) {
        $("installment-preview").style.display = amount > 0 ? "flex" : "none";
    }

    const note = $("installment-first-payment-note");
    if (note) {
        note.hidden = !selectedInstallmentBank || payment <= 0;
        note.textContent = note.hidden ? "" : recordsFirstInstallmentPayment(selectedInstallmentBank)
            ? `Перший платіж ${formatMoney(payment)} буде додано до витрат за датою покупки.`
            : "Перший платіж можна відмітити в розділі «ОЧ» після оплати.";
    }
}

function buildInstallmentPayment(installment, date) {
    const payments = installment.payments || [];
    const paidMonths = Number(installment.paidMonths || 0) + 1;
    const usedNumbers = new Set(payments.map(payment => Number(payment.paymentNumber)));
    let paymentNumber = paidMonths;
    if (usedNumbers.has(paymentNumber)) {
        paymentNumber = 1;
        while (usedNumbers.has(paymentNumber)) paymentNumber += 1;
    }

    const amount = installment.monthlyPayment;
    const payment = {
        id: generateId(),
        paymentNumber,
        amount,
        date,
        monthKey: getMonthKey(parseDate(date))
    };
    const transaction = {
        id: generateId(),
        type: "expense",
        amount,
        description: `${installment.description} — платіж ${paymentNumber}/${installment.term}`,
        category: installment.category,
        subcategory: installment.subcategory,
        installmentId: installment.id,
        installmentPayment: true,
        installmentPaymentNumber: paymentNumber,
        date,
        createdAt: new Date().toISOString()
    };
    return {
        installment: { ...installment, paidMonths, payments: [...payments, payment] },
        transaction
    };
}

function storeInstallmentPayment(nextInstallments, transaction) {
    const nextTransactions = [...transactions, transaction];
    const previousInstallments = JSON.stringify(installments);
    const nextInstallmentsValue = JSON.stringify(nextInstallments);
    const nextTransactionsValue = JSON.stringify(nextTransactions);

    if (!safeSet("myMoneInstallments", nextInstallmentsValue)) return false;
    if (!safeSet("myMoneTransactions", nextTransactionsValue)) {
        safeSet("myMoneInstallments", previousInstallments);
        return false;
    }

    installments = nextInstallments;
    transactions = nextTransactions;
    return true;
}

function saveInstallmentPurchase(amount, description, detected, date) {
    const term = Number($("installment-term")?.value || 0);
    if (!selectedInstallmentBank) {
        showToast("⚠️", "Обери банк");
        return;
    }
    if (!Number.isInteger(term) || term < 2 || term > 24) {
        showToast("⚠️", "Обери термін оплати");
        return;
    }
    const monthlyPayment = installmentPaymentAmount(amount, term);
    if (monthlyPayment <= 0) {
        showOperationInputError("operation-amount", "Сума замала для обраної кількості платежів.");
        return;
    }

    const installment = {
        id: generateId(),
        amount,
        description,
        category: detected.category,
        subcategory: detected.subcategory,
        bank: selectedInstallmentBank,
        term,
        monthlyPayment,
        paidMonths: 0,
        startDate: date,
        payments: []
    };

    let message = `ОЧ створено · ${formatMoney(monthlyPayment)}/міс.`;
    if (recordsFirstInstallmentPayment(installment.bank)) {
        const first = buildInstallmentPayment(installment, date);
        if (!storeInstallmentPayment([...installments, first.installment], first.transaction)) {
            showOperationStorageError();
            return;
        }
        message = `Перший платіж додано до витрат · ${formatMoney(monthlyPayment)}`;
    } else if (!storeNewOperationItem(installments, "myMoneInstallments", installment)) {
        return;
    }

    const remembered = rememberExpenseCategory(description);
    finishNewOperation(message, remembered);
}

/* =========================================================

   INSTALLMENT PAGE

   ========================================================= */


function renderInstallments() {

    const container = $("installments-list");


    if (!container) return;


    if ($("installments-count")) {

        $("installments-count").textContent =

            `${installments.length} покупок`;

    }


    renderBankCards();


    if (!installments.length) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">💳</div>


                <div class="empty-title">

                    Немає покупок в ОЧ

                </div>


                <div class="empty-description">

                    Під час створення витрати

                    можна оформити її в оплату частинами

                </div>

            </div>

        `;


        return;

    }


    container.innerHTML = installments

        .slice()

        .reverse()

        .map(installmentHTML)

        .join("");

}



/* =========================================================

   BANK CARDS

   ========================================================= */


function renderBankCards() {

    const container = $("installment-banks");


    if (!container) return;


    const banks = [

        {

            id: "privat",

            name: "Приват",

            icon: "P"

        },

        {

            id: "pumb",

            name: "ПУМБ",

            icon: "П"

        },

        {

            id: "mono",

            name: "mono",

            icon: "M"

        }

    ];


    container.innerHTML = banks.map(bank => `

        <button

            class="bank-card"

            onclick="openInstallmentBank('${bank.id}')"

        >

            <div class="bank-logo">

                ${bank.icon}

            </div>


            <div class="bank-name">

                ${bank.name}

            </div>

        </button>

    `).join("");

}



/* =========================================================

   BANK FILTER

   ========================================================= */


function openInstallmentBank(bank) {

    const filtered = installments.filter(

        item => item.bank === bank

    );


    const container = $("installments-list");


    if (!container) return;


    if (!filtered.length) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">💳</div>


                <div class="empty-title">

                    Немає покупок

                </div>


                <div class="empty-description">

                    Для цього банку ще немає активних ОЧ

                </div>


                <button

                    class="primary-button"

                    style="margin-top:15px;"

                    onclick="renderInstallments()"

                >

                    Показати всі

                </button>

            </div>

        `;


        return;

    }


    container.innerHTML = filtered

        .slice()

        .reverse()

        .map(installmentHTML)

        .join("");

}



/* =========================================================

   INSTALLMENT HTML

   ========================================================= */


function installmentHTML(item) {

    const paid = Number(item.paidMonths || 0);

    const total = Number(item.term || 1);


    const percent = Math.min(

        (paid / total) * 100,

        100

    );


    const remaining =

        Math.max(total - paid, 0);


    const bankName = {

        privat: "ПриватБанк",

        pumb: "ПУМБ",

        mono: "Monobank"

    }[item.bank] || item.bank;


    const canPay = paid < total;


    return `

        <div class="installment-card">


            <div class="installment-top">


                <div class="installment-icon">

                    ${getCategoryIcon(

                        item.category,

                        item.subcategory

                    )}

                </div>


                <div class="installment-info">


                    <div class="installment-title">

                        ${escapeHTML(item.description)}

                    </div>


                    <div class="installment-bank">

                        ${bankName}

                        •

                        ${item.term} міс.

                    </div>


                </div>


                <div class="installment-price">


                    <div class="installment-monthly">

                        ${formatMoney(item.monthlyPayment)}

                    </div>


                    <div class="installment-total">

                        / місяць

                    </div>


                </div>


            </div>


            <div class="installment-progress">


                <div class="installment-progress-top">


                    <span>

                        ${paid} з ${total} платежів

                    </span>


                    <span>

                        ${formatMoney(

                            Math.max(

                                item.amount -

                                item.monthlyPayment * paid,

                                0

                            )

                        )}

                    </span>


                </div>


                <div class="installment-progress-bar">


                    <div

                        class="installment-progress-fill"

                        style="width:${percent}%"

                    ></div>


                </div>


            </div>


            <div class="installment-actions">


                ${

                    canPay

                        ? `

                            <button

                                class="primary-button"

                                onclick="payInstallment('${item.id}')"

                            >

                                ✓ Оплатити цей місяць

                            </button>

                        `

                        : `

                            <button

                                class="secondary-button"

                                disabled

                            >

                                ✓ Повністю оплачено

                            </button>

                        `

                }


                <button

                    class="secondary-button"

                    onclick="showInstallmentInfo('${item.id}')"

                >

                    Деталі

                </button>


            </div>


        </div>

    `;

}



/* =========================================================

   PAY INSTALLMENT

   ========================================================= */


function payInstallment(id) {

    const installment = installments.find(

        item => item.id === id

    );


    if (!installment) return;


    if (

        Number(installment.paidMonths || 0) >=

        Number(installment.term)

    ) {

        showToast(

            "✓",

            "Цю покупку вже повністю оплачено"

        );


        return;

    }


    const now = new Date();


    const monthKey = getMonthKey(now);


    const alreadyPaidThisMonth =

        installment.payments?.some(

            payment =>

                payment.monthKey === monthKey

        );


    if (alreadyPaidThisMonth) {

        showToast(

            "ℹ️",

            "Платіж за цей місяць уже оплачений"

        );


        return;

    }


    const next = buildInstallmentPayment(installment, now.toISOString());
    const nextInstallments = installments.map(item => item === installment ? next.installment : item);
    if (!storeInstallmentPayment(nextInstallments, next.transaction)) {
        showToast("⚠️", "Не вдалося зберегти дані на цьому пристрої");
        return;
    }

    renderAll();
    showToast("✓", `Платіж ${next.transaction.installmentPaymentNumber}/${installment.term} оплачено`);
}



/* =========================================================

   INSTALLMENT DETAILS

   ========================================================= */


function showInstallmentInfo(id) {

    const item = installments.find(

        installment => installment.id === id

    );


    if (!item) return;


    const paid = Number(item.paidMonths || 0);


    const remaining =

        Math.max(

            item.term - paid,

            0

        );


    const remainingAmount =

        Math.max(

            item.amount -

            item.monthlyPayment * paid,

            0

        );


    const bankName = {

        privat: "ПриватБанк",

        pumb: "ПУМБ",

        mono: "Monobank"

    }[item.bank] || item.bank;


    if ($("installment-info-content")) {

        $("installment-info-content").innerHTML = `

            <div class="transaction-card">


                <div class="transaction-icon">

                    ${getCategoryIcon(

                        item.category,

                        item.subcategory

                    )}

                </div>


                <div class="transaction-info">


                    <div class="transaction-title">

                        ${escapeHTML(item.description)}

                    </div>


                    <div class="transaction-category">

                        ${item.category}

                        →

                        ${item.subcategory}

                    </div>


                </div>


            </div>


            <div class="divider"></div>


            <p>

                <strong>Банк:</strong>

                ${bankName}

            </p>


            <p style="margin-top:8px;">

                <strong>Повна сума:</strong>

                ${formatMoney(item.amount)}

            </p>


            <p style="margin-top:8px;">

                <strong>Щомісячний платіж:</strong>

                ${formatMoney(item.monthlyPayment)}

            </p>


            <p style="margin-top:8px;">

                <strong>Термін:</strong>

                ${item.term} місяців

            </p>


            <p style="margin-top:8px;">

                <strong>Оплачено:</strong>

                ${paid} / ${item.term}

            </p>


            <p style="margin-top:8px;">

                <strong>Залишилось:</strong>

                ${remaining} платежів

            </p>


            <p style="margin-top:8px;">

                <strong>Залишилось оплатити:</strong>

                ${formatMoney(remainingAmount)}

            </p>

        `;

    }


    openModal("installment-info-modal");

}



/* =========================================================

   TRANSACTIONS PAGE

   ========================================================= */


function renderTransactions() {

    const container = $("transactions-list");


    if (!container) return;


    let list = transactions.filter(

        item => !item.deleted

    );


    const search =

        $("transaction-search")?.value

            .toLowerCase()

            .trim() || "";


    if (search) {

        list = list.filter(item =>

            String(item.description || "")

                .toLowerCase()

                .includes(search)

        );

    }


    if (currentTransactionType !== "all") {

        list = list.filter(

            item =>

                item.type === currentTransactionType

        );

    }


    if (currentCategoryFilter !== "all") {

        list = list.filter(

            item =>

                item.category === currentCategoryFilter

        );

    }


    list.sort(

        (a, b) =>

            parseDate(b.date) - parseDate(a.date)

    );


    const expenses = list.filter(

        item => item.type === "expense"

    );


    const total = expenses.reduce(

        (sum, item) =>

            sum + Number(item.amount || 0),

        0

    );


    if ($("operations-count")) {

        $("operations-count").textContent =

            `${list.length} операцій`;

    }


    if ($("operations-total")) {

        $("operations-total").textContent =

            formatMoney(total);

    }


    if (!list.length) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">🔎</div>


                <div class="empty-title">

                    Нічого не знайдено

                </div>


                <div class="empty-description">

                    Спробуй змінити фільтри

                </div>

            </div>

        `;


        return;

    }


    container.innerHTML =

        list.map(transactionHTML).join("");

}



/* =========================================================

   TRANSACTION FILTERS

   ========================================================= */


function setTransactionTypeFilter(type) {

    currentTransactionType = type;


    document

        .querySelectorAll("[data-type-filter]")

        .forEach(button => {

            button.classList.toggle(

                "active",

                button.dataset.typeFilter === type

            );

        });


    renderTransactions();

}


function setCategoryFilter(category) {

    currentCategoryFilter = category;


    document

        .querySelectorAll("[data-category-filter]")

        .forEach(button => {

            button.classList.toggle(

                "active",

                button.dataset.categoryFilter === category

            );

        });


    renderTransactions();

}


function applyTransactionFilters() {

    renderTransactions();

}



/* =========================================================

   TRANSACTION DETAILS

   ========================================================= */


function openTransactionDetails(id) {

    const transaction = transactions.find(

        item => item.id === id

    );


    if (!transaction) return;


    const isIncome =

        transaction.type === "income";


    const category = isIncome

        ? "Дохід"

        : `${transaction.category || "Інше"} → ${transaction.subcategory || ""}`;


    if ($("transaction-details")) {

        $("transaction-details").innerHTML = `

            <div class="transaction-card">


                <div class="transaction-icon">

                    ${

                        isIncome

                            ? "💰"

                            : getCategoryIcon(

                                transaction.category,

                                transaction.subcategory

                            )

                    }

                </div>


                <div class="transaction-info">


                    <div class="transaction-title">

                        ${escapeHTML(

                            transaction.description ||

                            "Операція"

                        )}

                    </div>


                    <div class="transaction-category">

                        ${escapeHTML(category)}

                    </div>


                    <div class="transaction-date">

                        ${formatDate(transaction.date)}

                    </div>


                </div>


                <div

                    class="transaction-amount ${

                        isIncome

                            ? "income"

                            : "expense"

                    }"

                >

                    ${

                        isIncome

                            ? "+"

                            : "-"

                    }${formatMoney(transaction.amount)}

                </div>


            </div>


            ${

                transaction.installmentPayment

                    ? `

                        <div class="prediction active">

                            <div class="prediction-label">

                                ОПЛАТА ЧАСТИНАМИ

                            </div>


                            <div class="prediction-result">

                                Платіж

                                ${transaction.installmentPaymentNumber}

                            </div>

                        </div>

                    `

                    : ""

            }


            <div style="margin-top:18px;">

                <button

                    class="secondary-button"

                    onclick="openEditTransaction('${escapeAttribute(transaction.id)}')"

                >

                    ✏️ Редагувати

                </button>

            </div>

            <div style="margin-top:10px;">

                <button

                    class="danger-button"

                    onclick="deleteTransaction('${transaction.id}')"

                >

                    Видалити операцію

                </button>

            </div>

        `;

    }


    openModal("details-modal");

}



/* =========================================================

   DELETE TRANSACTION

   ========================================================= */


/* =========================================================

   EDIT TRANSACTION (сума, опис, дата)

   ========================================================= */


function toDateInputValue(value) {

    const date = parseDate(value);


    return `${date.getFullYear()}-${String(

        date.getMonth() + 1

    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

}


function openEditTransaction(id) {

    const transaction = transactions.find(item => item.id === id);


    if (!transaction) return;


    editingTransactionId = id;


    if ($("edit-title")) {

        $("edit-title").textContent =

            transaction.type === "income"

                ? "Редагувати дохід"

                : "Редагувати витрату";

    }


    $("edit-amount").value = String(transaction.amount).replace(".", ",");

    $("edit-description").value = transaction.description || "";

    $("edit-date").value = toDateInputValue(transaction.date);


    const categoryGroup = $("edit-category-group");

    const categorySelect = $("edit-category-select");


    if (categoryGroup && categorySelect) {

        const isExpense =

            transaction.type === "expense" && !transaction.installmentPayment;


        categoryGroup.style.display = isExpense ? "" : "none";


        if (isExpense) {

            const current = `${transaction.category}|${transaction.subcategory}`;

            const known =

                categories[transaction.category] &&

                categories[transaction.category].subcategories[

                    transaction.subcategory

                ] !== undefined;


            categorySelect.innerHTML =

                (known

                    ? ""

                    : `<option value="${escapeAttribute(current)}">${escapeHTML(

                          transaction.category + " → " + transaction.subcategory

                      )}</option>`) + categoryOptionsHTML(false);


            categorySelect.value = current;

        }

    }


    closeModal("details-modal");

    openModal("edit-modal");

}


function saveEditedTransaction() {

    const transaction = transactions.find(

        item => item.id === editingTransactionId

    );


    if (!transaction) return;


    const amount = parseAmount($("edit-amount")?.value);

    const description = ($("edit-description")?.value || "").trim();

    const dateValue = $("edit-date")?.value || "";


    if (amount <= 0) {

        showToast("⚠️", "Введи суму");

        return;

    }


    if (!description) {

        showToast("⚠️", "Введи опис");

        return;

    }


    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {

        showToast("⚠️", "Обери дату");

        return;

    }


    transaction.amount = amount;


    /* Категорія: ручний вибір має пріоритет (і запам'ятовується),

       інакше — перевизначаємо, лише якщо змінився опис */

    if (

        transaction.type === "expense" &&

        !transaction.installmentPayment

    ) {

        const chosen = parseCategoryValue($("edit-category-select")?.value);

        const originalKey = `${transaction.category}|${transaction.subcategory}`;


        if (

            chosen &&

            `${chosen.category}|${chosen.subcategory}` !== originalKey

        ) {

            transaction.category = chosen.category;

            transaction.subcategory = chosen.subcategory;

            saveCustomRule(description, chosen.category, chosen.subcategory);

        } else if (description !== transaction.description) {

            const detected = detectCategoryOrDefault(description);

            transaction.category = detected.category;

            transaction.subcategory = detected.subcategory;

        }

    }


    transaction.description = description;


    /* Дату міняємо лише якщо вона справді змінилась; час доби зберігаємо */

    if (dateValue !== toDateInputValue(transaction.date)) {

        const [year, month, day] = dateValue.split("-").map(Number);

        const old = parseDate(transaction.date);


        transaction.date = new Date(

            year,

            month - 1,

            day,

            old.getHours(),

            old.getMinutes(),

            old.getSeconds()

        ).toISOString();

    }


    transaction.updatedAt = new Date().toISOString();


    saveData();

    closeModal("edit-modal");

    editingTransactionId = null;

    renderAll();


    showToast("✓", "Зміни збережено");

}



function deleteTransaction(id) {

    const index = transactions.findIndex(item => item.id === id);


    if (index === -1) return;


    const transaction = transactions[index];

    let removedPayment = null;

    let installmentId = null;


    /* Платіж за розстрочкою — відкочуємо його в самій розстрочці */

    if (transaction.installmentPayment && transaction.installmentId) {

        const installment = installments.find(

            item => item.id === transaction.installmentId

        );


        if (installment) {

            installmentId = installment.id;

            removedPayment =

                (installment.payments || []).find(

                    payment =>

                        payment.paymentNumber ===

                        transaction.installmentPaymentNumber

                ) || null;


            installment.payments = (installment.payments || []).filter(

                payment =>

                    payment.paymentNumber !==

                    transaction.installmentPaymentNumber

            );

            installment.paidMonths = installment.payments.length;

        }

    }


    transactions.splice(index, 1);


    saveData();

    closeModal("details-modal");

    renderAll();


    showToast("🗑️", "Операцію видалено", {

        label: "Скасувати",

        duration: 6000,

        handler: () => {

            transactions.push(transaction);


            if (removedPayment && installmentId) {

                const installment = installments.find(

                    item => item.id === installmentId

                );


                if (installment) {

                    installment.payments.push(removedPayment);

                    installment.payments.sort(

                        (a, b) => a.paymentNumber - b.paymentNumber

                    );

                    installment.paidMonths = installment.payments.length;

                }

            }


            saveData();

            renderAll();

            showToast("↩️", "Операцію повернуто");

        }

    });

}


/* =========================================================

   ANALYTICS

   ========================================================= */


function monthStartingAt(date, offset = 0) {
    return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

function formatAnalyticsMonth(date) {
    return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function changeAnalyticsMonth(direction) {
    analyticsDate = monthStartingAt(analyticsDate, direction);
    selectedAnalyticsCategory = null;
    selectedAnalyticsDay = null;
    renderAnalytics();
}

function setAnalyticsMode(mode) {
    analyticsMode = mode;
    renderAnalytics();
}

function getExpensesForMonth(year, month) {
    return getExpenses().filter(item => isSameMonth(item.date, year, month));
}

function getAnalyticsMonth(date) {
    const income = getMonthIncome(date);
    const expenses = getMonthExpenses(date);
    return {
        income,
        expenses,
        incomeTotal: sumAmount(income),
        expenseTotal: sumAmount(expenses)
    };
}

function formatAnalyticsChange(value) {
    const rounded = Math.round(value * 100) / 100 || 0;
    return (rounded > 0 ? "+" : "") + formatMoney(rounded);
}

function renderAnalytics() {
    const current = getAnalyticsMonth(analyticsDate);
    $("analytics-month-title").textContent = formatAnalyticsMonth(analyticsDate);
    $("analytics-income-total").textContent = formatMoney(current.incomeTotal);
    $("analytics-expense-total").textContent = formatMoney(current.expenseTotal);

    const net = Math.round((current.incomeTotal - current.expenseTotal) * 100) / 100 || 0;
    const netElement = $("analytics-net-total");
    netElement.textContent = formatMoney(net);
    netElement.dataset.sign = net < 0 ? "negative" : net > 0 ? "positive" : "neutral";

    renderSpendingTimeline(current.expenses);

    const panels = {
        expense: "monthly-analytics-content",
        income: "income-analytics-content",
        compare: "comparison-section"
    };
    Object.entries(panels).forEach(([mode, panelId]) => {
        const active = mode === analyticsMode;
        const button = $(`analytics-mode-${mode}`);
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
        $(panelId).hidden = !active;
    });

    if (analyticsMode === "expense") {
        renderAnalyticsOperationStats(current.expenses, current.expenseTotal, {
            average: "analytics-average",
            biggest: "analytics-biggest",
            count: "analytics-month-description"
        });
        renderAnalyticsCategories(current.expenses);
        renderAnalyticsInsights(current.expenses);
        renderTopSubcategories(current.expenses);
        renderSavingPotential(current.expenses);
    } else if (analyticsMode === "income") {
        renderAnalyticsOperationStats(current.income, current.incomeTotal, {
            average: "analytics-income-average",
            biggest: "analytics-income-biggest",
            count: "analytics-income-count"
        });
        renderIncomeSources(current.income, current.incomeTotal);
    } else {
        renderComparison();
    }
}

function renderAnalyticsOperationStats(items, total, ids) {
    const largest = items.reduce((max, item) => Math.max(max, item.amount), 0);
    $(ids.average).textContent = items.length ? formatMoney(total / items.length) : "—";
    $(ids.biggest).textContent = items.length ? formatMoney(largest) : "—";
    $(ids.count).textContent = String(items.length);
}

const analyticsPercent = new Intl.NumberFormat("uk-UA", {
    style: "percent",
    maximumFractionDigits: 1
});

function renderIncomeSources(income, total) {
    const container = $("analytics-income-sources");
    if (!income.length) {
        container.innerHTML = '<p class="analytics-empty">За цей місяць доходів ще немає.</p>';
        return;
    }

    const sources = new Map();
    income.forEach(item => {
        const name = String(item.description || "").trim().replace(/\s+/g, " ") || "Дохід";
        const key = name.toLocaleLowerCase("uk");
        if (!sources.has(key)) sources.set(key, { name, amount: 0, count: 0 });
        const source = sources.get(key);
        source.amount += item.amount;
        source.count += 1;
    });

    const rows = [...sources.values()]
        .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name, "uk"))
        .map(source => {
            const share = source.amount / total;
            return `
                <li class="analytics-source">
                    <div class="analytics-source-head">
                        <strong class="analytics-source-name">${escapeHTML(source.name)}</strong>
                        <span class="analytics-source-amount">${formatMoney(source.amount)}</span>
                    </div>
                    <div class="analytics-source-track" aria-hidden="true">
                        <div class="analytics-source-fill" style="width:${share * 100}%"></div>
                    </div>
                    <div class="analytics-source-meta">
                        <span>${formatOperationCount(source.count)}</span>
                        <span>${analyticsPercent.format(share)}</span>
                    </div>
                </li>
            `;
        }).join("");
    container.innerHTML = `<ul class="analytics-source-list">${rows}</ul>`;
}

const operationPlural = new Intl.PluralRules("uk");

function formatOperationCount(count) {
    const labels = { one: "операція", few: "операції", many: "операцій", other: "операції" };
    return `${count} ${labels[operationPlural.select(count)]}`;
}

/* =========================================================

   ANALYTICS INSIGHTS

   ========================================================= */


function renderAnalyticsInsights(expenses) {

    const container = $("analytics-insights");


    if (!container) return;


    if (!expenses.length) {

        container.innerHTML = `

            <div class="insight-card">

                <div class="insight-icon">

                    📊

                </div>


                <div class="insight-text">

                    За цей місяць ще немає витрат.

                    Додай першу операцію, щоб побачити аналіз.

                </div>

            </div>

        `;


        return;

    }


    const total = expenses.reduce(

        (sum, item) =>

            sum + Number(item.amount || 0),

        0

    );


    const categoryTotals = {};


    expenses.forEach(item => {

        categoryTotals[item.category] =

            (categoryTotals[item.category] || 0) +

            Number(item.amount || 0);

    });


    const sorted =

        Object.entries(categoryTotals)

            .sort((a, b) => b[1] - a[1]);


    const biggestCategory =

        sorted[0];


    const percent =

        biggestCategory

            ? Math.round(

                (biggestCategory[1] / total) * 100

            )

            : 0;


    container.innerHTML = `

        <div class="insight-card">


            <div class="insight-icon">

                🔎

            </div>


            <div class="insight-text">

                Найбільша категорія цього місяця —

                <strong>

                    ${escapeHTML(biggestCategory?.[0] || "—")}

                </strong>.

                На неї припадає приблизно

                ${percent}% усіх витрат.

            </div>


        </div>


        <div class="insight-card">


            <div class="insight-icon">

                💰

            </div>


            <div class="insight-text">

                Середня витрата:

                <strong>

                    ${formatMoney(

                        total / expenses.length

                    )}

                </strong>

                за операцію.

            </div>


        </div>

    `;

}



/* =========================================================

   ANALYTICS CATEGORIES

   ========================================================= */


function renderAnalyticsCategories(expenses) {
    const container = $("analytics-categories");
    if (!expenses.length) {
        selectedAnalyticsCategory = null;
        container.innerHTML = '<p class="analytics-empty">За цей місяць витрат ще немає.</p>';
        return;
    }

    const total = sumAmount(expenses);
    const categoryTotals = new Map();
    expenses.forEach(item => {
        const category = item.category || "Інше";
        const subcategory = item.subcategory || "Інше";
        const amount = Number(item.amount || 0);
        if (!categoryTotals.has(category)) {
            categoryTotals.set(category, { amount: 0, count: 0, subcategories: new Map() });
        }
        const entry = categoryTotals.get(category);
        entry.amount += amount;
        entry.count += 1;
        entry.subcategories.set(subcategory, (entry.subcategories.get(subcategory) || 0) + amount);
    });

    if (!categoryTotals.has(selectedAnalyticsCategory)) selectedAnalyticsCategory = null;

    const rows = [...categoryTotals]
        .sort((a, b) => b[1].amount - a[1].amount)
        .map(([category, { amount, count, subcategories }], index) => {
            const share = total > 0 ? amount / total : 0;
            const item = document.createElement("div");
            item.className = "analytics-category-item";

            const panel = document.createElement("div");
            panel.id = `analytics-category-${index}-details`;
            panel.className = "analytics-category-panel category-details";
            panel.innerHTML = renderAnalyticsSubcategories(category, subcategories);

            const button = document.createElement("button");
            button.type = "button";
            button.className = "category-card";
            button.dataset.category = category;
            button.setAttribute("aria-controls", panel.id);
            button.addEventListener("click", () => {
                selectedAnalyticsCategory = selectedAnalyticsCategory === category ? null : category;
                updateCategoryPanels();
            });
            button.innerHTML = `
                <span class="category-main">
                    <span class="category-icon" aria-hidden="true">${categories[category]?.icon || "💰"}</span>
                    <span class="category-info">
                        <span class="category-name">${escapeHTML(category)}</span>
                        <span class="category-subtitle">${formatOperationCount(count)}</span>
                    </span>
                    <span>
                        <span class="category-amount">${formatMoney(amount)}</span>
                        <span class="category-percent">${analyticsPercent.format(share)}</span>
                    </span>
                    <span class="category-expand-indicator" aria-hidden="true"></span>
                </span>
                <span class="category-share-track" aria-hidden="true">
                    <span class="category-share-fill" style="width:${share * 100}%"></span>
                </span>
            `;
            item.replaceChildren(button, panel);
            return { category, item, button, panel };
        });

    function updateCategoryPanels() {
        rows.forEach(({ category, button, panel }) => {
            const expanded = category === selectedAnalyticsCategory;
            button.setAttribute("aria-expanded", String(expanded));
            panel.hidden = !expanded;
        });
    }

    updateCategoryPanels();
    container.replaceChildren(...rows.map(row => row.item));
}

function renderAnalyticsSubcategories(category, subcategories) {
    return [...subcategories]
        .sort((a, b) => b[1] - a[1])
        .map(([subcategory, amount]) => `
            <div class="subcategory-card">
                <div class="subcategory-left">
                    <div class="subcategory-icon" aria-hidden="true">${getCategoryIcon(category, subcategory)}</div>
                    <div class="subcategory-name">${escapeHTML(subcategory)}</div>
                </div>
                <div class="subcategory-amount">${formatMoney(amount)}</div>
            </div>
        `)
        .join("");
}

/* =========================================================

   DAILY CHART

   ========================================================= */


const spendingDateFormat = new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long" });
const spendingDayHeadingFormat = new Intl.DateTimeFormat("uk-UA", {
    day: "numeric", month: "long", year: "numeric"
});
const spendingWeekdayFormat = new Intl.DateTimeFormat("uk-UA", { weekday: "short" });
const calendarAmountFormat = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 });
const compactCalendarAmountFormat = new Intl.NumberFormat("uk-UA", {
    notation: "compact",
    maximumFractionDigits: 1
});

function getDailyExpenseTotals(date, expenses) {
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const totals = Array(daysInMonth).fill(0);
    expenses.forEach(expense => {
        const index = parseDate(expense.date).getDate() - 1;
        totals[index] += Number(expense.amount);
    });
    return totals;
}

function formatChartDayTotal(total) {
    return total === null ? "Такого дня немає" : formatMoney(total);
}

function renderSpendingTimeline(expenses) {
    const series = ["current", "previous", "earlier"].map((key, index) => {
        const month = monthStartingAt(analyticsDate, -index);
        const label = formatAnalyticsMonth(month);
        const totals = getDailyExpenseTotals(month, index === 0 ? expenses : getMonthExpenses(month));
        $(`expense-chart-${key}-legend`).textContent = label;
        return { key, label, totals };
    });
    const days = series[0].totals.map((total, index) => ({
        total,
        day: index + 1,
        date: new Date(analyticsDate.getFullYear(), analyticsDate.getMonth(), index + 1),
        chartTotals: series.map(period => period.totals[index] ?? null)
    }));
    $("spending-calendar-month").textContent = series[0].label;

    const chart = $("analytics-daily-chart");
    const calendar = $("spending-calendar-days");
    const chartButtons = renderDailyChart(chart, days, series);
    const now = new Date();
    const today = monthStartingAt(now).getTime() === analyticsDate.getTime() ? now.getDate() : 0;
    const calendarButtons = renderSpendingCalendar(calendar, days, today);

    function showDay(day, center = false) {
        const entry = days[day - 1];
        [chartButtons, calendarButtons].forEach(buttons => {
            buttons.forEach((button, index) => {
                const selected = index === day - 1;
                button.tabIndex = selected ? 0 : -1;
                button.setAttribute("aria-pressed", String(selected));
            });
        });

        const date = spendingDateFormat.format(entry.date);
        const chartAmounts = series.map((period, index) =>
            `<span class="cashflow-${period.key}">${period.label} · ${formatChartDayTotal(entry.chartTotals[index])}</span>`
        );
        $("analytics-daily-detail").innerHTML = `<strong>${date}</strong>${chartAmounts.join("")}`;
        $("spending-calendar-day-heading").textContent = spendingDayHeadingFormat.format(entry.date);
        $("spending-calendar-day-total").textContent = formatMoney(entry.total);
        revealSpendingCalendarDay(calendar, calendarButtons[day - 1], center);
    }

    function selectDay(day) {
        selectedAnalyticsDay = day;
        showDay(day);
    }

    [chart, calendar].forEach(container => {
        const buttons = container === chart ? chartButtons : calendarButtons;
        container.onclick = event => {
            const day = Number(event.target.closest("button[data-spending-day]")?.dataset.spendingDay);
            if (day) selectDay(day);
        };
        container.onkeydown = event => {
            const day = Number(event.target.closest("button[data-spending-day]")?.dataset.spendingDay);
            if (!day) return;

            let nextDay;
            if (event.key === "Home") nextDay = 1;
            else if (event.key === "End") nextDay = days.length;
            else if (event.key === "ArrowLeft") nextDay = day - 1;
            else if (event.key === "ArrowRight") nextDay = day + 1;
            else return;

            event.preventDefault();
            if (nextDay < 1 || nextDay > days.length) return;
            selectDay(nextDay);
            buttons[nextDay - 1].focus({ preventScroll: true });
        };
    });

    const lastExpenseDay = days.reduce((last, entry) => entry.total > 0 ? entry.day : last, 0);
    showDay(selectedAnalyticsDay ?? (today || lastExpenseDay || 1), true);
}

function renderDailyChart(chart, days, series) {
    chart.style.setProperty("--cashflow-days", days.length);
    const max = Math.max(...days.flatMap(entry => entry.chartTotals)) || 1;

    const buttons = days.map(entry => {
        const button = document.createElement("button");
        const date = spendingDateFormat.format(entry.date);
        const label = [1, 5, 10, 15, 20, 25, days.length].includes(entry.day) ? entry.day : "";
        const values = series.map((period, index) =>
            `${period.label} ${formatChartDayTotal(entry.chartTotals[index])}`
        );
        const bars = series.map((period, index) => {
            const amount = entry.chartTotals[index] ?? 0;
            const state = amount > 0 ? "" : " is-empty";
            return `<span class="cashflow-bar is-${period.key}${state}" style="height:${amount / max * 100}%"></span>`;
        });

        button.type = "button";
        button.className = "cashflow-day";
        button.dataset.spendingDay = entry.day;
        button.setAttribute("aria-label", [date, ...values].join(" · "));
        button.innerHTML = `
            <span class="cashflow-bars" aria-hidden="true">${bars.join("")}</span>
            <span class="cashflow-day-label" aria-hidden="true">${label}</span>
        `;
        return button;
    });
    chart.replaceChildren(...buttons);
    return buttons;
}

function revealSpendingCalendarDay(calendar, button, center) {
    if (!calendar.clientWidth) return;
    const strip = calendar.getBoundingClientRect();
    const day = button.getBoundingClientRect();
    if (center) calendar.scrollLeft += day.left - strip.left - (strip.width - day.width) / 2;
    else if (day.left < strip.left) calendar.scrollLeft += day.left - strip.left;
    else if (day.right > strip.right) calendar.scrollLeft += day.right - strip.right;
}

function renderSpendingCalendar(calendar, days, today) {
    const buttons = days.map(entry => {
        const button = document.createElement("button");
        const exact = formatMoney(entry.total);
        const amountFormat = entry.total >= 10000 ? compactCalendarAmountFormat : calendarAmountFormat;
        const display = amountFormat.format(entry.total).replace(/[\u00a0\u202f]/g, " ");
        const label = `${spendingDateFormat.format(entry.date)} · витрати ${exact}`;

        button.type = "button";
        button.className = "spending-calendar-day";
        button.classList.toggle("has-expenses", entry.total > 0);
        button.dataset.spendingDay = entry.day;
        button.setAttribute("aria-label", label);
        button.setAttribute("aria-controls", "spending-day-total-summary");
        button.title = label;
        if (entry.day === today) button.setAttribute("aria-current", "date");
        button.innerHTML = `
            <span class="spending-calendar-weekday">${spendingWeekdayFormat.format(entry.date)}</span>
            <span class="spending-calendar-date">${entry.day}</span>
            <span class="spending-calendar-amount">${display}</span>
        `;
        return button;
    });
    calendar.replaceChildren(...buttons);
    return buttons;
}

/* =========================================================

   TOP SUBCATEGORIES

   ========================================================= */


function renderTopSubcategories(expenses) {

    const container =

        $("analytics-subcategories");


    if (!container) return;


    const totals = {};


    expenses.forEach(item => {

        const sub =

            item.subcategory || "Інше";


        totals[sub] =

            (totals[sub] || 0) +

            Number(item.amount || 0);

    });


    const entries =

        Object.entries(totals)

            .sort((a, b) => b[1] - a[1])

            .slice(0, 8);


    if (!entries.length) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">📊</div>


                <div class="empty-title">

                    Немає підкатегорій

                </div>

            </div>

        `;


        return;

    }


    const max =

        entries[0][1];


    container.innerHTML =

        entries.map(

            ([name, amount]) => {


                const percent =

                    (amount / max) * 100;


                return `

                    <div class="subcategory-progress-card">


                        <div class="subcategory-progress-top">


                            <span>

                                ${escapeHTML(name)}

                            </span>


                            <span>

                                ${formatMoney(amount)}

                            </span>


                        </div>


                        <div class="subcategory-progress">


                            <div

                                class="subcategory-progress-fill"

                                style="width:${percent}%"

                            ></div>


                        </div>


                    </div>

                `;

            }

        ).join("");

}



/* =========================================================

   SAVING POTENTIAL

   ========================================================= */


function renderSavingPotential(expenses) {

    const container =

        $("analytics-saving-potential");


    if (!container) return;


    const totals = {};


    expenses.forEach(item => {

        const category =

            item.category || "Інше";


        totals[category] =

            (totals[category] || 0) +

            Number(item.amount || 0);

    });


    const entries =

        Object.entries(totals)

            .sort((a, b) => b[1] - a[1]);


    if (!entries.length) {

        container.innerHTML = "";

        return;

    }


    container.innerHTML =

        entries.map(

            ([category, amount]) => {


                const data =

                    categories[category];


                return `

                    <div class="saving-card">


                        <div class="saving-icon">

                            ${data?.icon || "💰"}

                        </div>


                        <div class="saving-info">


                            <div class="saving-name">

                                ${escapeHTML(category)}

                            </div>


                            <div class="saving-level">

                                Потенціал економії:

                                ${data?.saving || "Невідомо"}

                            </div>


                        </div>


                        <div class="saving-amount">

                            ${formatMoney(amount)}

                        </div>


                    </div>

                `;

            }

        ).join("");

}



/* =========================================================

   COMPARISON

   ========================================================= */


function getComparisonMonths() {
    return comparisonMonths ?? {
        first: analyticsDate,
        second: monthStartingAt(analyticsDate, -1)
    };
}

function changeComparisonMonth(period) {
    const month = Number($(`comparison-${period}-month`).value);
    const yearInput = $(`comparison-${period}-year`);
    const year = yearInput.valueAsNumber;
    if (!yearInput.reportValidity() || !Number.isInteger(year) || year < 1900 || year > 9999) return;

    comparisonMonths = { ...getComparisonMonths(), [period]: new Date(year, month, 1) };
    renderComparison();
}

function resetComparisonMonths() {
    comparisonMonths = null;
    renderComparison();
    $("comparison-first-month").focus();
}

function renderComparison() {
    const dates = getComparisonMonths();
    Object.entries(dates).forEach(([period, date]) => {
        const select = $(`comparison-${period}-month`);
        if (!select.options.length) {
            select.replaceChildren(...MONTHS.map((month, index) => new Option(month, index)));
        }
        select.value = date.getMonth();
        $(`comparison-${period}-year`).value = date.getFullYear();
    });

    const firstLabel = formatAnalyticsMonth(dates.first);
    const secondLabel = formatAnalyticsMonth(dates.second);
    $("comparison-period-summary").textContent = `Перший період ${firstLabel} · Другий період ${secondLabel}`;
    $("comparison-reset").hidden = comparisonMonths === null;

    const current = getAnalyticsMonth(dates.first);
    const previous = getAnalyticsMonth(dates.second);
    const rows = [
        { label: "Доходи", current: current.incomeTotal, previous: previous.incomeTotal, direction: 1 },
        { label: "Витрати", current: current.expenseTotal, previous: previous.expenseTotal, direction: -1 },
        {
            label: "Різниця",
            current: current.incomeTotal - current.expenseTotal,
            previous: previous.incomeTotal - previous.expenseTotal
        }
    ];
    $("analytics-comparison-metrics").innerHTML = `
        <table class="analytics-comparison-table" aria-label="Порівняння фінансів за два місяці" aria-describedby="comparison-period-summary">
            <thead>
                <tr>
                    <th scope="col">Показник</th>
                    <th scope="col">Перший</th>
                    <th scope="col">Другий</th>
                    <th scope="col">Зміна</th>
                </tr>
            </thead>
            <tbody>
                ${rows.map(row => {
                    const difference = Math.round((row.current - row.previous) * 100) / 100 || 0;
                    const trend = difference * (row.direction ?? 1);
                    const trendClass = trend > 0 ? "is-positive" : trend < 0 ? "is-negative" : "";
                    const percent = row.direction && row.previous > 0
                        ? (difference > 0 ? "+" : "") + analyticsPercent.format(difference / row.previous)
                        : "";
                    return `
                        <tr>
                            <th scope="row">${row.label}</th>
                            <td>${formatMoney(row.current)}</td>
                            <td>${formatMoney(row.previous)}</td>
                            <td class="${trendClass}">
                                ${formatAnalyticsChange(difference)}
                                ${percent ? `<small>${percent}</small>` : ""}
                            </td>
                        </tr>
                    `;
                }).join("")}
            </tbody>
        </table>
    `;

    renderComparisonCategories(current.expenses, previous.expenses);
}

/* =========================================================

   COMPARISON CATEGORIES

   ========================================================= */


function renderComparisonCategories(

    currentExpenses,

    previousExpenses

) {

    const container =

        $("comparison-categories");


    if (!container) return;


    const current = {};

    const previous = {};


    currentExpenses.forEach(item => {

        current[item.category] =

            (current[item.category] || 0) +

            Number(item.amount || 0);

    });


    previousExpenses.forEach(item => {

        previous[item.category] =

            (previous[item.category] || 0) +

            Number(item.amount || 0);

    });


    const categoriesSet =

        new Set([

            ...Object.keys(current),

            ...Object.keys(previous)

        ]);


    const entries =

        [...categoriesSet]

            .map(category => ({

                category,

                current: current[category] || 0,

                previous: previous[category] || 0,

                difference:

                    (current[category] || 0) -

                    (previous[category] || 0)

            }))

            .sort(

                (a, b) =>

                    Math.abs(b.difference) -

                    Math.abs(a.difference)

            );


    if (!entries.length) {
        container.innerHTML = '<p class="analytics-empty">За ці два місяці витрат немає.</p>';
        return;
    }

    container.innerHTML =

        entries.map(item => `

            <div class="subcategory-card">


                <div class="subcategory-left">


                    <div class="subcategory-icon">

                        ${

                            categories[

                                item.category

                            ]?.icon || "💰"

                        }

                    </div>


                    <div>


                        <div class="subcategory-name">

                            ${escapeHTML(

                                item.category

                            )}

                        </div>


                        <div

                            style="

                                color:var(--text-muted);

                                font-size:10px;

                                margin-top:3px;

                            "

                        >

                            ${formatMoney(item.current)}

                            у першому періоді /
                            ${formatMoney(item.previous)}
                            у другому

                        </div>


                    </div>


                </div>


                <div

                    class="subcategory-amount"

                    style="

                        color:${

                            item.difference > 0

                                ? "var(--red)"

                                : item.difference < 0

                                    ? "var(--green)"

                                    : "var(--text-secondary)"

                        };

                    "

                >

                    ${

                        item.difference > 0

                            ? "+"

                            : ""

                    }${formatMoney(item.difference)}

                </div>


            </div>

        `).join("");

}



/* =========================================================

   BUDGET

   ========================================================= */


function openBudgetModal() {

    if ($("budget-amount")) {

        $("budget-amount").value =

            budget || "";

    }


    openModal("budget-modal");

}


function saveBudget() {

    const value = parseAmount($("budget-amount")?.value);


    if (value < 0) {

        showToast(

            "⚠️",

            "Некоректний бюджет"

        );


        return;

    }


    budget = value;


    saveData();


    closeModal("budget-modal");


    renderAll();


    showToast(

        "✓",

        "Бюджет оновлено"

    );

}


function renderBudgetPage() {

    const expenses = getMonthExpenses();

    const spent = sumAmount(expenses);

    const percent = budget > 0 ? (spent / budget) * 100 : 0;


    if ($("budget-page-total")) {

        $("budget-page-total").textContent = formatMoney(budget);

    }


    applyBudgetProgress($("budget-page-progress"), percent);


    if ($("budget-page-spent")) {

        $("budget-page-spent").textContent = formatMoney(spent);

    }


    if ($("budget-page-left")) {

        $("budget-page-left").textContent =

            budget > 0 ? formatMoney(budget - spent) : "—";

    }


    renderBudgetCategories(expenses);

}


/* =========================================================

   BUDGET CATEGORIES

   ========================================================= */


function renderBudgetCategories(expenses) {

    const container =

        $("budget-categories");


    if (!container) return;


    const totals = {};


    expenses.forEach(item => {

        totals[item.category] =

            (totals[item.category] || 0) +

            Number(item.amount || 0);

    });


    const entries =

        Object.entries(totals)

            .sort((a, b) => b[1] - a[1]);


    if (!entries.length) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">💰</div>


                <div class="empty-title">

                    Немає витрат

                </div>

            </div>

        `;


        return;

    }


    container.innerHTML =

        entries.map(

            ([category, amount]) => {


                const percent =

                    budget > 0

                        ? Math.min(

                            (amount / budget) * 100,

                            100

                        )

                        : 0;


                return `

                    <div class="budget-category">


                        <div class="budget-category-top">


                            <div class="budget-category-name">

                                ${

                                    categories[

                                        category

                                    ]?.icon || "💰"

                                }

                                ${escapeHTML(category)}

                            </div>


                            <div class="budget-category-values">

                                ${formatMoney(amount)}

                            </div>


                        </div>


                        <div class="progress">


                            <div

                                class="progress-bar"

                                style="width:${percent}%"

                            ></div>


                        </div>


                    </div>

                `;

            }

        ).join("");

}



/* =========================================================

   GOALS

   ========================================================= */


function openGoalModal() {

    selectedGoalId = null;


    if ($("goal-name")) {

        $("goal-name").value = "";

    }


    if ($("goal-target")) {

        $("goal-target").value = "";

    }


    openModal("goal-modal");

}


function saveGoal() {

    const name =

        $("goal-name")?.value.trim() || "";


    const target = parseAmount($("goal-target")?.value);


    if (!name) {

        showToast(

            "⚠️",

            "Введи назву цілі"

        );


        return;

    }


    if (!target || target <= 0) {

        showToast(

            "⚠️",

            "Введи суму цілі"

        );


        return;

    }


    goals.push({

        id: generateId(),

        name,

        target,

        current: 0,

        createdAt: new Date().toISOString()

    });


    saveData();


    closeModal("goal-modal");


    renderGoals();


    showToast(

        "🎯",

        "Ціль створено"

    );

}


function renderGoals() {

    const container =

        $("goals-list");


    if (!container) return;


    if (!goals.length) {

        container.innerHTML = `

            <div class="empty-state">


                <div class="empty-icon">

                    🎯

                </div>


                <div class="empty-title">

                    Немає цілей

                </div>


                <div class="empty-description">

                    Створи ціль і відстежуй,

                    скільки вже накопичено

                </div>


            </div>

        `;


        return;

    }


    container.innerHTML =

        goals.map(goal => {


            const percent =

                goal.target > 0

                    ? Math.min(

                        (goal.current / goal.target) * 100,

                        100

                    )

                    : 0;


            return `

                <div class="goal-card">


                    <div class="goal-top">


                        <div class="goal-name">

                            🎯

                            ${escapeHTML(goal.name)}

                        </div>


                        <div class="goal-percent">

                            ${Math.round(percent)}%

                        </div>


                    </div>


                    <div class="goal-values">


                        <div class="goal-current">

                            ${formatMoney(goal.current)}

                        </div>


                        <div class="goal-target">

                            ${formatMoney(goal.target)}

                        </div>


                    </div>


                    <div class="goal-progress">


                        <div

                            class="goal-progress-fill"

                            style="width:${percent}%"

                        ></div>


                    </div>


                    <button

                        class="secondary-button"

                        style="margin-top:12px;"

                        onclick="openGoalMoneyModal('${goal.id}')"

                    >

                        + Додати гроші

                    </button>


                    <button

                        class="danger-button"

                        style="margin-top:8px;"

                        onclick="deleteGoal('${goal.id}')"

                    >

                        Видалити ціль

                    </button>


                </div>

            `;

        }).join("");

}



/* =========================================================

   GOAL MONEY

   ========================================================= */


function deleteGoal(id) {

    const index = goals.findIndex(item => item.id === id);


    if (index === -1) return;


    const [goal] = goals.splice(index, 1);


    saveData();

    renderGoals();


    showToast("🗑️", `Ціль «${goal.name}» видалено`, {

        label: "Скасувати",

        duration: 6000,

        handler: () => {

            goals.splice(Math.min(index, goals.length), 0, goal);

            saveData();

            renderGoals();

            showToast("↩️", "Ціль повернуто");

        }

    });

}


function openGoalMoneyModal(id) {

    selectedGoalId = id;


    const goal =

        goals.find(

            item => item.id === id

        );


    if (!goal) return;


    if ($("goal-money-name")) {

        $("goal-money-name").textContent =

            goal.name;

    }


    if ($("goal-money-amount")) {

        $("goal-money-amount").value = "";

    }


    openModal("goal-money-modal");

}


function addMoneyToGoal() {

    if (!selectedGoalId) return;


    const amount = parseAmount($("goal-money-amount")?.value);


    if (!amount || amount <= 0) {

        showToast(

            "⚠️",

            "Введи суму"

        );


        return;

    }


    const goal =

        goals.find(

            item =>

                item.id === selectedGoalId

        );


    if (!goal) return;


    goal.current += amount;


    if (goal.current > goal.target) {

        goal.current = goal.target;

    }


    saveData();


    closeModal("goal-money-modal");


    renderGoals();


    showToast(

        "🎯",

        "Ціль оновлено"

    );

}



/* =========================================================

   SETTINGS

   ========================================================= */


function renderSettings() {

    if ($("settings-current-name")) {

        $("settings-current-name").textContent =

            userName;

    }


    if ($("settings-name")) {

        $("settings-name").value =

            userName;

    }


    if ($("settings-avatar")) {

        $("settings-avatar").textContent =

            getInitials(userName);

    }


    if ($("header-avatar")) {

        $("header-avatar").textContent =

            getInitials(userName);

    }

}


function getInitials(name) {

    const parts =

        String(name || "К")

            .trim()

            .split(/\s+/);


    if (parts.length === 1) {

        return parts[0]

            .charAt(0)

            .toUpperCase();

    }


    return (

        parts[0].charAt(0) +

        parts[1].charAt(0)

    ).toUpperCase();

}


function saveUserName() {

    const value =

        $("settings-name")?.value.trim() || "";


    if (!value) {

        showToast(

            "⚠️",

            "Введи ім'я"

        );


        return;

    }


    userName = value;


    saveData();

    renderSettings();

    renderHome();


    showToast(

        "✓",

        "Ім'я збережено"

    );

}



/* =========================================================

   EXPORT

   ========================================================= */


async function saveFile(content, fileName, mimeType) {

    /* На телефонах (особливо iOS PWA) звичайне скачування часто не працює —

       використовуємо системне меню "Поділитися", якщо воно є. */

    try {

        const file = new File([content], fileName, { type: mimeType });


        if (

            navigator.canShare &&

            navigator.canShare({ files: [file] }) &&

            /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

        ) {

            await navigator.share({ files: [file], title: "My Mone" });

            return true;

        }

    } catch (error) {

        if (error && error.name === "AbortError") return false;

    }


    const blob = new Blob([content], { type: mimeType });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");


    link.href = url;

    link.download = fileName;

    document.body.appendChild(link);

    link.click();

    link.remove();


    setTimeout(() => URL.revokeObjectURL(url), 1000);


    return true;

}


async function exportData() {

    const data = {

        app: "My Mone",

        version: 3,

        exportedAt: new Date().toISOString(),

        transactions,

        budget,

        goals,

        installments,

        rules: customRules,

        userName

    };


    const saved = await saveFile(

        JSON.stringify(data, null, 2),

        `my-mone-backup-${getTodayISO()}.json`,

        "application/json"

    );


    if (saved) {

        markBackupDone();

        showToast("✓", "Резервну копію збережено");

    }

}


function csvCell(value) {

    const text = String(value ?? "");


    return /[";\r\n]/.test(text)

        ? `"${text.replace(/"/g, '""')}"`

        : text;

}


async function exportCSV() {

    const rows = [

        ["Дата", "Тип", "Сума", "Категорія", "Підкатегорія", "Опис"]

    ];


    [...transactions]

        .sort((a, b) => parseDate(b.date) - parseDate(a.date))

        .forEach(item => {

            rows.push([

                toDateInputValue(item.date),

                item.type === "income" ? "Дохід" : "Витрата",

                String(item.amount).replace(".", ","),

                item.category || "",

                item.subcategory || "",

                item.description || ""

            ]);

        });


    /* BOM + ";" — щоб Excel відкрив українською без "кракозябрів" */

    const csv =

        "\uFEFF" +

        rows.map(row => row.map(csvCell).join(";")).join("\r\n");


    const saved = await saveFile(

        csv,

        `my-mone-${getTodayISO()}.csv`,

        "text/csv"

    );


    if (saved) {

        showToast("✓", "CSV збережено");

    }

}


/* =========================================================

   BACKUP REMINDER + PERSISTENT STORAGE

   ========================================================= */


function getLastBackup() {

    return loadNumber("myMoneLastBackup");

}


function markBackupDone() {

    safeSet("myMoneLastBackup", String(Date.now()));

    renderBackupBanner();

    renderSettingsExtras();

}


function snoozeBackupBanner() {

    safeSet("myMoneBackupSnooze", String(Date.now() + 7 * 86400000));

    renderBackupBanner();

}


function renderBackupBanner() {

    const banner = $("backup-banner");


    if (!banner) return;


    const last = getLastBackup();

    const now = Date.now();

    const needed =

        transactions.length >= 5 &&

        (!last || now - last > 30 * 86400000) &&

        now > loadNumber("myMoneBackupSnooze");


    banner.style.display = needed ? "flex" : "none";


    if ($("backup-banner-text")) {

        $("backup-banner-text").textContent = last

            ? `Остання копія: ${new Date(last).toLocaleDateString("uk-UA")}. Час зробити нову.`

            : "Ще не було резервної копії. Збережи файл на випадок втрати даних.";

    }

}


function renderSettingsExtras() {

    const last = getLastBackup();


    if ($("settings-last-backup")) {

        $("settings-last-backup").textContent = last

            ? new Date(last).toLocaleDateString("uk-UA")

            : "ще не було";

    }


    const status = $("settings-storage-status");


    if (!status) return;


    if (navigator.storage && navigator.storage.persisted) {

        navigator.storage

            .persisted()

            .then(persisted => {

                status.textContent = persisted

                    ? "Захищено від автоочищення"

                    : "Браузер може очистити";

            })

            .catch(() => {

                status.textContent = "Невідомо";

            });

    } else {

        status.textContent = "Невідомо";

    }

}


async function requestPersistentStorage() {

    try {

        if (navigator.storage && navigator.storage.persist) {

            await navigator.storage.persist();

        }

    } catch (error) {

        /* не критично */

    }

}


/* =========================================================

   IMPORT

   ========================================================= */


function importData(event) {

    const input = event.target;

    const file = input.files && input.files[0];


    if (!file) return;


    const reader = new FileReader();


    reader.onload = function () {

        try {

            const data = JSON.parse(reader.result);


            if (!data || typeof data !== "object" || Array.isArray(data)) {

                throw new Error("format");

            }


            if (

                !Array.isArray(data.transactions) &&

                !Array.isArray(data.goals) &&

                !Array.isArray(data.installments)

            ) {

                throw new Error("empty");

            }


            if (!confirm("Замінити поточні дані даними з файлу?")) {

                return;

            }


            transactions = Array.isArray(data.transactions) ? data.transactions : [];

            goals = Array.isArray(data.goals) ? data.goals : [];

            installments = Array.isArray(data.installments) ? data.installments : [];

            customRules = Array.isArray(data.rules) ? data.rules : [];


            const importedBudget = Number(data.budget);

            budget = Number.isFinite(importedBudget) && importedBudget > 0

                ? importedBudget

                : 0;


            if (typeof data.userName === "string" && data.userName.trim()) {

                userName = data.userName.trim().slice(0, 40);

            }


            /* Файли старої версії містили окреме поле income */

            if (Number(data.income) > 0) {

                safeSet("myMoneIncome", String(Number(data.income)));

            }


            selectedAnalyticsCategory = null;


            migrateData();

            saveData();

            renderAll();


            showToast("✓", "Дані імпортовано");

        } catch (error) {

            showToast("❌", "Не вдалося імпортувати файл");

        }

    };


    reader.onerror = function () {

        showToast("❌", "Не вдалося прочитати файл");

    };


    reader.readAsText(file);

    input.value = "";

}


/* =========================================================

   CLEAR DATA

   ========================================================= */


function clearAllData() {

    if (!confirm("Точно видалити всі дані My Mone?")) return;


    transactions = [];

    budget = 0;

    goals = [];

    installments = [];

    selectedAnalyticsCategory = null;


    customRules = [];

    safeSet("myMoneIncome", "0");

    safeSet("myMoneLastBackup", "0");

    saveData();

    renderAll();


    showToast("✓", "Усі дані видалено");

}


/* =========================================================

   MODALS

   ========================================================= */


const modalInitialFocus = {
    "add-operation-modal": "operation-amount"
};

function getModalInitialFocus(modal) {
    const focusId = modalInitialFocus[modal?.id];
    return focusId ? $(focusId) : null;
}

function openModal(id) {
    const modal = $(id);
    if (!modal) return;
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    modal.inert = false;
    const initialFocus = getModalInitialFocus(modal);
    if (initialFocus) {
        $("app").inert = true;
        modal.querySelector(".modal-content").scrollTop = 0;
        initialFocus.focus({ preventScroll: true });
    }
}

function closeModal(id) {
    const modal = $(id);
    if (!modal) return;
    modal.classList.remove("active");
    const managesFocus = Boolean(getModalInitialFocus(modal));
    if (managesFocus) {
        if (modal.contains(document.activeElement)) document.activeElement.blur();
        modal.inert = true;
    }
    if (!document.querySelector(".modal.active")) {
        document.body.style.overflow = "";
        if (managesFocus) {
            $("app").inert = false;
            restoreAddOperationFocus();
        }
    }
}

function restoreAddOperationFocus() {
    const button = $("add-operation-button");
    if (!button) return;
    const deadline = performance.now() + 1000;

    function focusWhenVisible() {
        if (document.activeElement !== document.body || document.querySelector(".modal.active")) return;
        if (getComputedStyle(button).visibility === "visible") {
            button.focus({ preventScroll: true });
        } else if (performance.now() < deadline) {
            setTimeout(focusWhenVisible, 40);
        }
    }

    requestAnimationFrame(focusWhenVisible);
}


/* =========================================================

   MODAL BACKDROP

   ========================================================= */


document.addEventListener(

    "click",

    event => {


        const modal =

            event.target.classList.contains("modal")

                ? event.target

                : null;


        if (modal) closeModal(modal.id);

    }

);



/* =========================================================

   TOAST

   ========================================================= */


let toastTimer = null;


function showToast(icon = "✓", message = "", action = null) {

    const toast = $("toast");


    if (!toast) return;


    if ($("toast-icon")) {

        $("toast-icon").textContent = icon;

    }


    if ($("toast-message")) {

        $("toast-message").textContent = message;

    }


    const button = $("toast-action");


    if (button) {

        if (action && action.handler) {

            button.textContent = action.label || "OK";

            button.style.display = "inline-block";

            button.onclick = () => {

                clearTimeout(toastTimer);

                toast.classList.remove("show", "has-action");

                action.handler();

            };

            toast.classList.add("has-action");

        } else {

            button.style.display = "none";

            button.onclick = null;

            toast.classList.remove("has-action");

        }

    }


    toast.classList.add("show");


    clearTimeout(toastTimer);


    toastTimer = setTimeout(

        () => {

            toast.classList.remove("show", "has-action");

        },

        action ? action.duration || 6000 : 2500

    );

}



/* =========================================================

   RENDER ALL

   ========================================================= */


function renderAll() {

    renderHome();

    renderTransactions();

    renderInstallments();

    renderBudgetPage();

    renderGoals();

    renderSettings();

}



/* =========================================================

   KEYBOARD

   ========================================================= */


document.addEventListener("keydown", event => {
    const openModals = [...document.querySelectorAll(".modal.active")];
    if (event.key === "Escape") {
        openModals.forEach(modal => closeModal(modal.id));
        return;
    }

    const modal = openModals[openModals.length - 1];
    if (event.key !== "Tab" || !getModalInitialFocus(modal)) return;
    const focusable = [...modal.querySelectorAll("button, input, select, textarea, summary, [href], [tabindex]")]
        .filter(element => {
            const closed = element.closest("details:not([open])");
            return !element.disabled && element.tabIndex >= 0 && element.getClientRects().length
                && (!closed || element === closed.querySelector("summary"));
        });
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
    }
});

/* =========================================================

   ESCAPE ATTRIBUTE

   ========================================================= */


function escapeAttribute(value) {

    return String(value || "")

        .replace(/\\/g, "\\\\")

        .replace(/'/g, "\\'");

}



/* =========================================================

   SERVICE WORKER

   ========================================================= */


function registerServiceWorker() {

    if (!("serviceWorker" in navigator)) return;


    /* Service Worker працює лише на https та localhost */

    const secure =

        location.protocol === "https:" ||

        location.hostname === "localhost" ||

        location.hostname === "127.0.0.1";


    if (!secure) return;


    const hadController = !!navigator.serviceWorker.controller;


    /* Нова версія встановилась у фоні — пропонуємо перезапуск */

    navigator.serviceWorker.addEventListener("controllerchange", () => {

        if (!hadController) return;


        showToast("🔄", "Доступна нова версія", {

            label: "Оновити",

            duration: 15000,

            handler: () => location.reload()

        });

    });


    const register = () => {

        navigator.serviceWorker

            .register("./sw.js")

            .then(registration => registration.update())

            .catch(error => {

                console.warn("Service Worker не підключено:", error);

            });

    };


    if (document.readyState === "complete") {

        register();

    } else {

        window.addEventListener("load", register);

    }

}


/* =========================================================

   INITIALIZATION

   ========================================================= */


document.addEventListener("DOMContentLoaded", () => {

    migrateData();

    fillCategorySelects();

    renderAll();

    showPage("home");

    registerServiceWorker();

    requestPersistentStorage();

});



/* =========================================================

   INTEGRATED MOTION ENGINE - all interaction code in app.js

   ========================================================= */


/* ============================================================

   MY MONE · MOTION ENGINE

   Presentation-only enhancements. Does not touch financial data,

   localStorage, category detection or installment calculations.

   ============================================================ */

(function () {

    "use strict";


    const prefersReducedMotion = () =>

        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;


    const $ = id => document.getElementById(id);

    const timers = new WeakMap();

    const amountTargets = new Map();

    const activeCounters = new Map();

    let renderDepth = 0;


    function updateNavIndicator() {

        const nav = document.querySelector(".bottom-nav");

        if (!nav) return;

        const active = nav.querySelector(".nav-item.active");

        nav.classList.toggle("mm-no-selection", !active);

        nav.querySelectorAll(".nav-item").forEach(item => {

            if (item === active) item.setAttribute("aria-current", "page");

            else item.removeAttribute("aria-current");

        });

        if (!active) return;

        const bounds = nav.getBoundingClientRect();

        const button = active.getBoundingClientRect();

        if (!bounds.width || !button.width) return;

        nav.style.setProperty("--mm-indicator-left", (button.left - bounds.left) + "px");

        nav.style.setProperty("--mm-indicator-width", button.width + "px");

    }


    // Animated page transitions keep the outgoing screen visible briefly.

    if (typeof window.showPage === "function") {

        const originalShowPage = window.showPage;

        window.showPage = function (page) {

            const previous = document.querySelector(".page.active");

            const next = $("page-" + page);

            if (!next) return;


            document.querySelectorAll(".page.page-leaving").forEach(el => {

                clearTimeout(timers.get(el));

                el.classList.remove("page-leaving");

            });


            const changing = previous && previous !== next;

            const result = originalShowPage.apply(this, arguments);

            if (changing && !prefersReducedMotion()) {

                previous.classList.add("page-leaving");

                const timer = setTimeout(() => previous.classList.remove("page-leaving"), 255);

                timers.set(previous, timer);

            }

            requestAnimationFrame(updateNavIndicator);

            return result;

        };

    }


    // Closing a bottom sheet animates out (the existing close function still

    // manages scroll lock and correct modal state).

    if (typeof window.closeModal === "function") {

        const originalClose = window.closeModal;

        window.closeModal = function (id) {

            const modal = $(id);

            if (!modal || !modal.classList.contains("active") || prefersReducedMotion()) {

                return originalClose.apply(this, arguments);

            }

            clearTimeout(timers.get(modal));

            modal.classList.add("mm-closing");

            const result = originalClose.apply(this, arguments);

            const timer = setTimeout(() => modal.classList.remove("mm-closing"), 265);

            timers.set(modal, timer);

            return result;

        };

    }


    if (typeof window.openModal === "function") {

        const originalOpen = window.openModal;

        window.openModal = function (id) {

            const modal = $(id);

            if (modal) {

                clearTimeout(timers.get(modal));

                modal.classList.remove("mm-closing");

            }

            return originalOpen.apply(this, arguments);

        };

    }


    // Ensure Escape also uses the animated closing sequence.

    document.addEventListener("keydown", event => {

        if (event.key !== "Escape") return;

        const active = Array.from(document.querySelectorAll(".modal.active"));

        if (!active.length) return;

        event.preventDefault();

        event.stopImmediatePropagation();

        active.forEach(modal => window.closeModal?.(modal.id));

    }, true);


    // Stagger newly-rendered rows, cards, insights, rankings and bank buttons.

    const collectionIds = [

        "home-transactions", "transactions-list", "analytics-insights",

        "analytics-categories",

        "analytics-subcategories", "analytics-saving-potential",

        "comparison-categories", "installment-banks", "installments-list",

        "budget-categories", "goals-list"

    ];

    function animateCollection(container) {

        if (!container || prefersReducedMotion()) return;

        const items = Array.from(container.children).slice(0, 25);

        items.forEach((item, index) => {

            item.classList.remove("mm-list-item");

            item.style.setProperty("--mm-delay", Math.min(index, 10) * 42 + "ms");

            // Force restart only for newly-created nodes; no opacity is hidden by default.

            void item.offsetWidth;

            item.classList.add("mm-list-item");

        });

    }


    // The animation engine only observes child additions: no storage mutation

    // and no infinite loop when modifying element styles or classes.

    function installCollectionObservers() {

        collectionIds.forEach(id => {

            const container = $(id);

            if (!container) return;

            const observer = new MutationObserver(records => {

                if (records.some(record => record.addedNodes.length)) {

                    animateCollection(container);

                }

            });

            observer.observe(container, { childList: true });

        });

    }


    function parseCurrency(text) {

        const clean = String(text || "").trim().replace(/[\u00a0\u202f\s]/g, "");

        const match = clean.match(/^(-?[\d.,]+)₴$/);

        if (!match) return null;

        const value = Number(match[1].replace(/,/g, "."));

        return Number.isFinite(value) ? value : null;

    }


    const amountIds = [

        "balance-value", "home-income", "home-expenses", "home-budget",

        "operations-total", "analytics-average", "analytics-biggest",
        "analytics-income-total", "analytics-expense-total", "analytics-net-total",
        "analytics-income-average", "analytics-income-biggest",

        "budget-page-total", "budget-page-spent", "budget-page-left"

    ];

    const currencyFormat = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 });

    function formatCurrency(value) { return currencyFormat.format(value) + " ₴"; }


    function updateCounters() {

        amountIds.forEach(id => {

            const el = $(id);

            if (!el) return;

            const target = parseCurrency(el.textContent);

            if (target === null) return;

            const previous = amountTargets.has(id) ? amountTargets.get(id) : 0;

            const existing = activeCounters.get(id);

            if (previous === target) {

                // A new render may have written the definitive amount while

                // an older ticker is still running. Never let an old frame

                // overwrite a freshly rendered financial value.

                if (existing) {

                    cancelAnimationFrame(existing);

                    activeCounters.delete(id);

                    el.textContent = formatCurrency(target);

                }

                return;

            }

            amountTargets.set(id, target);

            if (existing) cancelAnimationFrame(existing);

            if (prefersReducedMotion() || document.hidden) {

                el.textContent = formatCurrency(target);

                return;

            }

            const duration = 640;

            const started = performance.now();

            const delta = target - previous;

            const tick = now => {

                const fraction = Math.min((now - started) / duration, 1);

                const eased = 1 - Math.pow(1 - fraction, 4);

                el.textContent = formatCurrency(previous + delta * eased);

                if (fraction < 1) activeCounters.set(id, requestAnimationFrame(tick));

                else {

                    el.textContent = formatCurrency(target);

                    activeCounters.delete(id);

                }

            };

            activeCounters.set(id, requestAnimationFrame(tick));

        });

    }

    function finishCounters() {

        // Cancel a previous run *before* another renderer rewrites DOM text.

        // This prevents intermediate counter frames from ever being treated as

        // real financial amounts on a re-render or tab switch.

        for (const [id, frame] of activeCounters) {

            cancelAnimationFrame(frame);

            const el = $(id);

            if (el && amountTargets.has(id)) {

                el.textContent = formatCurrency(amountTargets.get(id));

            }

        }

        activeCounters.clear();

    }


    ["renderHome", "renderTransactions", "renderAnalytics", "renderBudgetPage", "renderComparison", "renderAll"].forEach(name => {

        if (typeof window[name] !== "function") return;

        const original = window[name];

        window[name] = function () {

            if (renderDepth === 0) finishCounters();

            renderDepth++;

            try {

                return original.apply(this, arguments);

            } finally {

                renderDepth--;

                if (renderDepth === 0) updateCounters();

            }

        };

    });


    // Month controls, analytics tabs and category selection feel responsive.

    ["changeAnalyticsMonth", "setAnalyticsMode"].forEach(name => {

        if (typeof window[name] !== "function") return;

        const original = window[name];

        window[name] = function () {

            const result = original.apply(this, arguments);

            if (!prefersReducedMotion()) {

                const title = $("analytics-month-title");

                title?.animate?.([

                    { opacity: .3, transform: "translateY(5px)" },

                    { opacity: 1, transform: "translateY(0)" }

                ], { duration: 290, easing: "cubic-bezier(.22,1,.36,1)" });

            }

            return result;

        };

    });


    // Light tactile feedback for all controls, including dynamically created ones.

    document.addEventListener("pointerdown", event => {

        const control = event.target.closest("button, .category-card, .transaction-card, .installment-card");

        if (!control || prefersReducedMotion()) return;

        control.classList.remove("mm-pressed");

        void control.offsetWidth;

        control.classList.add("mm-pressed");

    }, { passive: true });

    document.addEventListener("animationend", event => {

        if (event.animationName === "mm-tap") event.target.classList.remove("mm-pressed");

    });


    document.addEventListener("DOMContentLoaded", () => {

        installCollectionObservers();

        requestAnimationFrame(() => {

            updateNavIndicator();

            updateCounters();

            // No long animation on load for hidden screens; freshly-rendered

            // content animates when its page opens.

            const visible = document.querySelector(".page.active");

            visible?.querySelectorAll(".transactions-list, .analytics-categories").forEach(animateCollection);

        });

        window.addEventListener("resize", updateNavIndicator, { passive: true });

        window.addEventListener("orientationchange", updateNavIndicator, { passive: true });

    });

})();



/* ==========================================================

   MY MONE / KEYBOARD-AWARE TAB BAR

   Keeps the floating tabs out of the keyboard area on iOS and Android.

   Visual-only: no transactions or saved financial data are changed.

   ========================================================== */

(function () {

    "use strict";


    const isTouchDevice = () =>

        window.matchMedia("(pointer: coarse)").matches ||

        navigator.maxTouchPoints > 0;


    function isTextField(element) {

        if (!(element instanceof HTMLElement)) return false;

        if (element.isContentEditable) return true;

        return element.matches(

            'textarea, select, input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([type="button"]):not([type="submit"])'

        );

    }


    let viewportBaseline = Math.max(

        window.innerHeight,

        window.visualViewport?.height || 0

    );

    let wasEditing = false;

    let blurTimeout = null;


    function updateDockVisibility() {

        const vv = window.visualViewport;

        const visibleHeight = vv ? vv.height : window.innerHeight;
        const operationModal = document.querySelector("#add-operation-modal.active");
        if (operationModal && vv) {
            operationModal.style.setProperty("--operation-viewport-top", `${vv.offsetTop}px`);
            operationModal.style.setProperty("--operation-viewport-height", `${visibleHeight}px`);
        }

        const editing = isTouchDevice() && isTextField(document.activeElement);


        // Safari's visual viewport shrinks when its software keyboard opens.

        // Preserve the previous maximum until the keyboard has gone away.

        if (!editing && visibleHeight > viewportBaseline - 90) {

            viewportBaseline = Math.max(viewportBaseline, visibleHeight);

        }


        const viewportShrunk = viewportBaseline - visibleHeight > 140;

        if (editing) wasEditing = true;

        if (!editing && !viewportShrunk) wasEditing = false;


        document.body.classList.toggle(

            "mm-keyboard-active",

            editing || (wasEditing && viewportShrunk)

        );

        document.body.classList.toggle(

            "mm-modal-open",

            Boolean(document.querySelector(".modal.active"))

        );

    }


    document.addEventListener("focusin", () => {

        clearTimeout(blurTimeout);

        updateDockVisibility();

    }, true);


    document.addEventListener("focusout", () => {

        clearTimeout(blurTimeout);

        // iPhone dismisses the keyboard asynchronously after blur.

        blurTimeout = setTimeout(updateDockVisibility, 120);

        setTimeout(updateDockVisibility, 450);

    }, true);


    window.visualViewport?.addEventListener(

        "resize", updateDockVisibility, { passive: true }

    );
    window.visualViewport?.addEventListener("scroll", updateDockVisibility, { passive: true });

    window.addEventListener("resize", () => {

        if (!isTextField(document.activeElement)) {

            viewportBaseline = Math.max(

                window.innerHeight,

                window.visualViewport?.height || 0

            );

        }

        updateDockVisibility();

    }, { passive: true });


    window.addEventListener("orientationchange", () => {

        viewportBaseline = Math.max(

            window.innerHeight,

            window.visualViewport?.height || 0

        );

        setTimeout(updateDockVisibility, 350);

    }, { passive: true });


    document.addEventListener("DOMContentLoaded", () => {

        const modals = document.querySelectorAll(".modal");

        const observer = new MutationObserver(updateDockVisibility);

        modals.forEach(modal => observer.observe(modal, {

            attributes: true,

            attributeFilter: ["class"]

        }));

        updateDockVisibility();

    });

})();