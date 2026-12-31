// Currency Database with flags (using flagcdn country codes) & names
const CURRENCIES = [
    { code: "EUR", name: "Euro", country: "eu" },
    { code: "USD", name: "Dollar Américain", country: "us" },
    { code: "MAD", name: "Dirham Marocain", country: "ma" },
    { code: "GBP", name: "Livre Sterling", country: "gb" },
    { code: "CAD", name: "Dollar Canadien", country: "ca" },
    { code: "CHF", name: "Franc Suisse", country: "ch" },
    { code: "JPY", name: "Yen Japonais", country: "jp" },
    { code: "AUD", name: "Dollar Australien", country: "au" },
    { code: "AED", name: "Dirham des E.A.U", country: "ae" },
    { code: "SAR", name: "Riyal Saoudien", country: "sa" },
    { code: "CNY", name: "Yuan Chinois", country: "cn" },
    { code: "TRY", name: "Livre Turque", country: "tr" },
    { code: "DZD", name: "Dinar Algérien", country: "dz" },
    { code: "TND", name: "Dinar Tunisien", country: "tn" },
    { code: "EGP", name: "Livre Égyptienne", country: "eg" },
    { code: "BRL", name: "Réal Brésilien", country: "br" },
    { code: "INR", name: "Rupie Indienne", country: "in" },
    { code: "RUB", name: "Rouble Russe", country: "ru" },
    { code: "SEK", name: "Couronne Suédoise", country: "se" },
    { code: "NOK", name: "Couronne Norvégienne", country: "no" }
];

// Quick convert target currencies list
const QUICK_CURRENCIES = ["USD", "EUR", "MAD", "GBP", "CHF"];

// State Variables
let state = {
    from: "EUR",
    to: "USD",
    amount: 1,
    rates: {},
    lastUpdated: null,
    selectingTarget: null, // "from" or "to"
    history: []
};

// DOM Elements
const amountInput = document.getElementById('amountInput');
const fromCurrencyBtn = document.getElementById('fromCurrencyBtn');
const toCurrencyBtn = document.getElementById('toCurrencyBtn');
const fromFlag = document.getElementById('fromFlag');
const toFlag = document.getElementById('toFlag');
const fromCode = document.getElementById('fromCode');
const toCode = document.getElementById('toCode');
const swapBtn = document.getElementById('swapBtn');
const swapIcon = document.getElementById('swapIcon');
const convertedResultInput = document.getElementById('convertedResultInput');
const mainResultDisplay = document.getElementById('mainResultDisplay');
const unitRateDisplay = document.getElementById('unitRateDisplay');
const updateStatusText = document.getElementById('updateStatusText');
const quickCardsContainer = document.getElementById('quickCardsContainer');
const historyContainer = document.getElementById('historyContainer');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// Modal Elements
const currencyModal = document.getElementById('currencyModal');
const modalContent = document.getElementById('modalContent');
const closeModalBtn = document.getElementById('closeModalBtn');
const currencySearchInput = document.getElementById('currencySearchInput');
const modalCurrencyList = document.getElementById('modalCurrencyList');

// Theme Toggle Elements
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');
const appBody = document.getElementById('appBody');

// Toast Elements
const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastMessage = document.getElementById('toastMessage');

// Utility: Get Flag URL from Country Code
function getFlagUrl(countryCode) {
    return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
}

// Show Toast Notification
function showToast(message, type = "success") {
    toastMessage.textContent = message;

    if (type === "error") {
        toastIcon.className = "fa-solid fa-circle-exclamation text-red-400 text-base";
    } else if (type === "info") {
        toastIcon.className = "fa-solid fa-circle-info text-blue-400 text-base";
    } else {
        toastIcon.className = "fa-solid fa-circle-check text-emerald-400 dark:text-emerald-600 text-base";
    }

    toast.classList.remove('translate-y-20', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');

    setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 2500);
}

// Initialize Theme
function initTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
        appBody.className = "animated-bg dark:text-slate-100 text-slate-800 min-h-screen transition-colors duration-500 flex flex-col justify-between";
        themeIcon.className = "fa-solid fa-sun text-yellow-400 text-lg";
    } else {
        document.documentElement.classList.remove('dark');
        appBody.className = "animated-bg-light text-slate-800 min-h-screen transition-colors duration-500 flex flex-col justify-between";
        themeIcon.className = "fa-solid fa-moon text-indigo-600 text-lg";
    }
}

// Toggle Dark / Light Theme
themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    if (isDark) {
        appBody.className = "animated-bg dark:text-slate-100 text-slate-800 min-h-screen transition-colors duration-500 flex flex-col justify-between";
        themeIcon.className = "fa-solid fa-sun text-yellow-400 text-lg";
    } else {
        appBody.className = "animated-bg-light text-slate-800 min-h-screen transition-colors duration-500 flex flex-col justify-between";
        themeIcon.className = "fa-solid fa-moon text-indigo-600 text-lg";
    }
});

// Fetch Live Exchange Rates from API
async function fetchExchangeRates() {
    try {
        updateStatusText.innerHTML = `<i class="fa-solid fa-spinner animate-spin mr-1"></i> Chargement...`;
        
        const response = await fetch(`https://open.er-api.com/v6/latest/${state.from}`);
        const data = await response.json();

        if (data.result === 'success') {
            state.rates = data.rates;
            state.lastUpdated = new Date();
            updateStatusText.textContent = "Taux en direct à jour";
            calculateResult();
            renderQuickCards();
        } else {
            showToast("Erreur lors de la récupération des taux", "error");
            updateStatusText.textContent = "Erreur de mise à jour";
        }
    } catch (error) {
        console.error("API Fetch Error:", error);
        showToast("Problème de connexion réseau", "error");
        updateStatusText.textContent = "Mode hors ligne";
    }
}

// Calculate and Render Main Conversion Results
function calculateResult() {
    const rate = state.rates[state.to];

    if (!rate) {
        convertedResultInput.textContent = "N/A";
        mainResultDisplay.textContent = "Indisponible";
        return;
    }

    const calculated = (state.amount * rate);
    
    // Format numbers neatly with currency formatting
    const formattedResult = new Intl.NumberFormat('fr-FR', {
        maximumFractionDigits: 4
    }).format(calculated);

    const formattedUnitRate = new Intl.NumberFormat('fr-FR', {
        maximumFractionDigits: 4
    }).format(rate);

    // Update UI
    convertedResultInput.textContent = `${formattedResult} ${state.to}`;
    mainResultDisplay.textContent = `${formattedResult} ${state.to}`;
    unitRateDisplay.textContent = `1 ${state.from} = ${formattedUnitRate} ${state.to}`;

    // Add to history if amount > 0
    if (state.amount > 0) {
        addHistoryItem(state.amount, state.from, calculated, state.to);
    }
}

// Render Quick Multi-Currency Cards Section
function renderQuickCards() {
    quickCardsContainer.innerHTML = '';
    
    QUICK_CURRENCIES.filter(code => code !== state.from).slice(0, 3).forEach(code => {
        const currencyObj = CURRENCIES.find(c => c.code === code) || { name: code, country: 'un' };
        const rate = state.rates[code] || 0;
        const converted = (state.amount * rate).toFixed(2);

        const cardHtml = `
            <div class="flex items-center justify-between p-2.5 rounded-xl bg-white/5 dark:bg-white/5 hover:bg-white/10 transition-all border border-white/5">
                <div class="flex items-center gap-3">
                    <img src="${getFlagUrl(currencyObj.country)}" alt="${code}" class="w-6 h-4 object-cover rounded">
                    <div>
                        <div class="font-bold text-xs">${code}</div>
                        <div class="text-[10px] text-slate-400">${currencyObj.name}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="font-bold text-xs">${converted} ${code}</div>
                    <div class="text-[10px] text-slate-400">1 ${state.from} = ${rate.toFixed(3)}</div>
                </div>
            </div>
        `;
        quickCardsContainer.insertAdjacentHTML('beforeend', cardHtml);
    });
}

// Add Conversion to History
function addHistoryItem(amount, from, result, to) {
    const newItem = {
        id: Date.now(),
        text: `${amount} ${from} = ${result.toFixed(2)} ${to}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Keep max 5 history items
    state.history = [newItem, ...state.history.filter(i => i.text !== newItem.text)].slice(0, 5);
    renderHistory();
}

// Render History UI
function renderHistory() {
    if (state.history.length === 0) {
        historyContainer.innerHTML = `<p class="text-xs text-slate-500 italic text-center py-6">Aucun historique pour l'instant</p>`;
        return;
    }

    historyContainer.innerHTML = state.history.map(item => `
        <div class="flex items-center justify-between p-2 rounded-lg bg-white/5 text-xs">
            <span class="font-semibold text-slate-300 dark:text-slate-200">${item.text}</span>
            <span class="text-[10px] text-slate-500">${item.time}</span>
        </div>
    `).join('');
}

// Clear History Event
clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    renderHistory();
    showToast("Historique effacé", "info");
});

// Swap Currencies Action
swapBtn.addEventListener('click', () => {
    // Animation effect
    swapIcon.classList.add('rotate-180-active');
    setTimeout(() => swapIcon.classList.remove('rotate-180-active'), 500);

    // Swap Values
    const temp = state.from;
    state.from = state.to;
    state.to = temp;

    updateCurrencyUI();
    fetchExchangeRates();
});

// Update UI Button Labels & Flags
function updateCurrencyUI() {
    const fromObj = CURRENCIES.find(c => c.code === state.from);
    const toObj = CURRENCIES.find(c => c.code === state.to);

    if (fromObj) {
        fromCode.textContent = fromObj.code;
        fromFlag.src = getFlagUrl(fromObj.country);
    }
    if (toObj) {
        toCode.textContent = toObj.code;
        toFlag.src = getFlagUrl(toObj.country);
    }
}

// Open Modal to Select Currency
function openCurrencyModal(target) {
    state.selectingTarget = target; // 'from' or 'to'
    currencySearchInput.value = '';
    renderModalCurrencyList(CURRENCIES);
    
    currencyModal.classList.remove('opacity-0', 'pointer-events-none');
    modalContent.classList.remove('scale-95');
    modalContent.classList.add('scale-100');
    currencySearchInput.focus();
}

// Close Modal
function closeModal() {
    currencyModal.classList.add('opacity-0', 'pointer-events-none');
    modalContent.classList.remove('scale-100');
    modalContent.classList.add('scale-95');
}

// Render List inside Selection Modal
function renderModalCurrencyList(currencies) {
    modalCurrencyList.innerHTML = currencies.map(c => `
        <button onclick="selectCurrency('${c.code}')" class="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/10 transition-all text-left group">
            <div class="flex items-center gap-3">
                <img src="${getFlagUrl(c.country)}" alt="${c.code}" class="w-6 h-4 object-cover rounded shadow-sm">
                <div>
                    <div class="font-bold text-sm group-hover:text-blue-400 transition-colors">${c.code}</div>
                    <div class="text-xs text-slate-400">${c.name}</div>
                </div>
            </div>
            <i class="fa-solid fa-chevron-right text-xs text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity"></i>
        </button>
    `).join('');
}

// Currency Selection Callback from Modal
window.selectCurrency = function(code) {
    if (state.selectingTarget === 'from') {
        if (code === state.to) state.to = state.from; // Swap if same
        state.from = code;
    } else {
        if (code === state.from) state.from = state.to; // Swap if same
        state.to = code;
    }
    
    updateCurrencyUI();
    closeModal();
    fetchExchangeRates();
};

// Filter Currencies via Search Input
currencySearchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const filtered = CURRENCIES.filter(c => 
        c.code.toLowerCase().includes(query) || 
        c.name.toLowerCase().includes(query)
    );
    renderModalCurrencyList(filtered);
});

// Amount Input Event Listener
amountInput.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    state.amount = isNaN(val) ? 0 : val;
    calculateResult();
    renderQuickCards();
});

// Trigger Modals
fromCurrencyBtn.addEventListener('click', () => openCurrencyModal('from'));
toCurrencyBtn.addEventListener('click', () => openCurrencyModal('to'));
closeModalBtn.addEventListener('click', closeModal);
currencyModal.addEventListener('click', (e) => {
    if (e.target === currencyModal) closeModal();
});

// Refresh Button
document.getElementById('refreshBtn').addEventListener('click', () => {
    const refreshIcon = document.getElementById('refreshIcon');
    refreshIcon.classList.add('animate-spin');
    fetchExchangeRates().then(() => {
        setTimeout(() => refreshIcon.classList.remove('animate-spin'), 600);
        showToast("Taux de change actualisés", "success");
    });
});

// Copy Result to Clipboard with execCommand Fallback
document.getElementById('copyBtn').addEventListener('click', () => {
    const textToCopy = mainResultDisplay.textContent.trim();
    
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(textToCopy)
            .then(() => showToast("Résultat copié !", "success"))
            .catch(() => fallbackCopy(textToCopy));
    } else {
        fallbackCopy(textToCopy);
    }
});

function fallbackCopy(text) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
        document.execCommand('copy');
        showToast("Résultat copié !", "success");
    } catch (err) {
        showToast("Impossible de copier", "error");
    }
    document.body.removeChild(tempInput);
}

// Initialize App
initTheme();
updateCurrencyUI();
fetchExchangeRates();