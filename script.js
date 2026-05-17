(function () {
    'use strict';

    var trumpOrder = [
        { suit: 'clubs', card: 'Q' },
        { suit: 'diams', card: '7' },
        { suit: 'spades', card: 'Q' },
        { suit: 'hearts', card: 'Q' },
        { suit: 'diams', card: 'Q' },
        { suit: 'clubs', card: 'J' },
        { suit: 'spades', card: 'J' },
        { suit: 'hearts', card: 'J' },
        { suit: 'diams', card: 'J', partner: true },
        { suit: 'diams', card: 'A' },
        { suit: 'diams', card: '10' },
        { suit: 'diams', card: 'K' },
        { suit: 'diams', card: '9' },
        { suit: 'diams', card: '8' },
    ];

    var pointTable = [
        { card: 'A', value: 11 },
        { card: '10', value: 10 },
        { card: 'K', value: 4 },
        { card: 'Q', value: 3 },
        { card: 'J', value: 2 },
        { card: '9 8 7', value: 0 },
    ];

    var failTable = [
        { card: 'A' },
        { card: '10' },
        { card: 'K' },
        { card: '9' },
        { card: '8' },
        { card: '7' },
    ];

    var suitEntities = {
        clubs: '&clubs;',
        diams: '&diams;',
        spades: '&spades;',
        hearts: '&hearts;',
    };

    var failSuits = ['clubs', 'spades', 'hearts'];

    function loadSetting(key, fallback) {
        try {
            var val = localStorage.getItem(key);
            return val !== null ? val : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function saveSetting(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {}
    }

    function setVh() {
        document.documentElement.style.setProperty('--vh', window.innerHeight + 'px');
    }

    function renderTrumpCards() {
        var trumpSuits = document.getElementById('trump-suits');
        var trumpCards = document.getElementById('trump-cards');

        trumpOrder.forEach(function (item) {
            var suitSpan = document.createElement('div');
            suitSpan.className = 'trump-card';
            suitSpan.innerHTML = '<span class="suit ' + item.suit + '">' + suitEntities[item.suit] + '</span>';
            trumpSuits.appendChild(suitSpan);

            var cardDiv = document.createElement('div');
            cardDiv.className = 'trump-card';
            cardDiv.textContent = item.card;
            if (item.partner) {
                cardDiv.className = 'trump-card trump-card-with-chip';
                var chip = document.createElement('span');
                chip.className = 'partner-chip';
                chip.textContent = 'Partner';
                cardDiv.appendChild(chip);
            }
            trumpCards.appendChild(cardDiv);
        });
    }

    function renderPointsTable() {
        var pointsCards = document.getElementById('points-cards');
        var pointsValues = document.getElementById('points-values');

        pointTable.forEach(function (item) {
            var cardDiv = document.createElement('div');
            cardDiv.textContent = item.card;
            pointsCards.appendChild(cardDiv);

            var valueDiv = document.createElement('div');
            valueDiv.textContent = item.value;
            pointsValues.appendChild(valueDiv);
        });
    }

    function renderFailCards() {
        var failCards = document.getElementById('fail-cards');

        failTable.forEach(function (item) {
            failSuits.forEach(function (suit) {
                var suitSpan = document.createElement('span');
                suitSpan.className = 'suit ' + suit;
                suitSpan.innerHTML = suitEntities[suit];
                failCards.appendChild(suitSpan);
            });

            var cardSpan = document.createElement('span');
            cardSpan.textContent = item.card;
            failCards.appendChild(cardSpan);
        });
    }

    function renderCalcButtons() {
        var container = document.getElementById('calc-buttons');
        pointTable.forEach(function (item) {
            if (item.value === 0) return;

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'calc-btn';
            btn.textContent = item.card + ' = +' + item.value;
            btn.addEventListener('click', function () {
                addCalcPoints(item.value);
            });
            container.appendChild(btn);
        });
    }

    function updateCalcDisplay() {
        document.getElementById('calc-total').textContent = calcTotal;
    }

    function addCalcPoints(value) {
        calcHistory.push(calcTotal);
        calcTotal += value;
        updateCalcDisplay();
    }

    function undoCalc() {
        if (calcHistory.length > 0) {
            calcTotal = calcHistory.pop();
            updateCalcDisplay();
        }
    }

    function resetCalc() {
        calcTotal = 0;
        calcHistory = [];
        updateCalcDisplay();
    }

    function openCalc() {
        var overlay = document.getElementById('calc-overlay');
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        document.getElementById('calc-close').focus();
    }

    function closeCalc() {
        var overlay = document.getElementById('calc-overlay');
        if (!overlay.classList.contains('open')) return;
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.getElementById('calc-toggle').focus();
    }

    var wakeLock = null;

    var calcTotal = 0;
    var calcHistory = [];

    var sunIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-14a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1Zm0 15a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1Zm9-7a1 1 0 1 1 0 2h-1a1 1 0 1 1 0-2h1ZM5 11a1 1 0 1 1 0 2H4a1 1 0 1 1 0-2h1Zm12.95-4.36a1 1 0 0 1 0 1.41l-.7.7a1 1 0 1 1-1.42-1.41l.71-.7a1 1 0 0 1 1.41 0ZM8.17 15.83a1 1 0 0 1 0 1.42l-.71.7a1 1 0 1 1-1.41-1.41l.7-.71a1 1 0 0 1 1.42 0Zm9.78 2.12a1 1 0 0 1-1.41 0l-.71-.7a1 1 0 1 1 1.42-1.42l.7.71a1 1 0 0 1 0 1.41ZM8.17 8.17a1 1 0 0 1-1.42 0l-.7-.71a1 1 0 0 1 1.41-1.41l.71.7a1 1 0 0 1 0 1.42Z"/></svg>';
    var moonIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.34a1 1 0 0 1 .22 1.04A9 9 0 1 1 8.62 3.58a1 1 0 0 1 1.25 1.25 7 7 0 0 0 9.3 9.3 1 1 0 0 1 1.03.21ZM12 19a7 7 0 0 0 5.62-2.83A9 9 0 0 1 7.83 6.38 7 7 0 0 0 12 19Z"/></svg>';

    function updateThemeButton(isDarkMode) {
        var themeToggle = document.getElementById('theme-toggle');

        themeToggle.innerHTML = isDarkMode ? sunIcon : moonIcon;
        themeToggle.setAttribute('aria-label', isDarkMode ? 'Switch to light mode' : 'Switch to dark mode');
    }

    function toggleTheme() {
        var isDarkMode = document.body.classList.toggle('dark-mode');

        updateThemeButton(isDarkMode);
        saveSetting('sheepshead-dark-mode', isDarkMode ? 'true' : 'false');
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            var promise = 'wakeLock' in navigator
                ? navigator.wakeLock.request('screen').then(function (lock) {
                    wakeLock = lock;
                }).catch(function () {})
                : Promise.resolve();

            promise.then(function () {
                document.documentElement.requestFullscreen().catch(function () {});
            });
        } else {
            if (wakeLock) {
                wakeLock.release().catch(function () {});
                wakeLock = null;
            }
            document.exitFullscreen().catch(function () {});
        }
    }

    function init() {
        var savedDarkMode = loadSetting('sheepshead-dark-mode', 'false');
        if (savedDarkMode === 'true') {
            document.body.classList.add('dark-mode');
        }

        setVh();
        window.addEventListener('resize', setVh);
        updateThemeButton(document.body.classList.contains('dark-mode'));

        renderTrumpCards();
        renderPointsTable();
        renderFailCards();

        renderCalcButtons();

        document.getElementById('app-root').addEventListener('dblclick', toggleFullscreen);
        document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
        document.getElementById('calc-toggle').addEventListener('click', openCalc);
        document.getElementById('calc-close').addEventListener('click', closeCalc);
        document.getElementById('calc-backdrop').addEventListener('click', closeCalc);
        document.getElementById('calc-undo').addEventListener('click', undoCalc);
        document.getElementById('calc-reset').addEventListener('click', resetCalc);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeCalc();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
