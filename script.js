const budgetForm = document.getElementById('budget-form');
const sumInput = document.querySelector('#sum-input');
const sectionSelect = document.querySelector('#section-select');
const formOutput = document.getElementById('form-output');
const cards = document.querySelectorAll('.card');
const themeToggle = document.getElementById('theme-toggle');
const scrollTopBtn = document.getElementById('scroll-top-btn');

// 1. Переключение светлой и тёмной темы
function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-theme', isDark);
    if (themeToggle) {
        themeToggle.textContent = isDark ? '☀️' : '🌙';
        themeToggle.setAttribute(
            'aria-label',
            isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'
        );
    }
}

const savedTheme = localStorage.getItem('finsmart-theme');
if (savedTheme) {
    applyTheme(savedTheme);
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const nextTheme = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
        applyTheme(nextTheme);
        localStorage.setItem('finsmart-theme', nextTheme);
    });
}

// 2. Всплывающая кнопка "Наверх"
if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 350) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// 3. Выбор раздела в форме при наведении на карточку
cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
        if (sectionSelect && card.dataset.section) {
            sectionSelect.value = card.dataset.section;
        }
    });
});

// 4. Форма калькулятора
if (budgetForm && sumInput && sectionSelect && formOutput) {
    budgetForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const sum = Number(sumInput.value);
        const section = sectionSelect.value;
        let levelText = '';
        let sectionNote = '';

        if (sumInput.value === '' || sum < 0) {
            levelText = 'Укажи число от 0.';
        } else if (sum === 0) {
            levelText = 'Сумма 0 — старт с нуля.';
        } else if (sum < 500) {
            levelText = `Сумма ${sum} — небольшой остаток.`;
        } else {
            levelText = `Сумма ${sum} — есть запас.`;
        }

        switch (section) {
            case 'budget':
                sectionNote = 'Раздел: Мой бюджет.';
                break;
            case 'pocket':
                sectionNote = 'Раздел: Карманные деньги.';
                break;
            case 'savings':
                sectionNote = 'Раздел: Накопления.';
                break;
            case 'mistakes':
                sectionNote = 'Раздел: Финансовые ошибки.';
                break;
            default:
                sectionNote = '';
        }

        formOutput.textContent = `${levelText} ${sectionNote}`;
    });
}

// 5. Кот, следящий за мышкой
const peekingCat = document.querySelector('.peeking-cat');
const pupils = document.querySelectorAll('.cat-pupil');
const glints = document.querySelectorAll('.cat-glint');

if (peekingCat && pupils.length) {
    pupils.forEach((pupil, index) => {
        pupil.dataset.baseCx = pupil.getAttribute('cx');
        pupil.dataset.baseCy = pupil.getAttribute('cy');
        if (glints[index]) {
            glints[index].dataset.baseCx = glints[index].getAttribute('cx');
            glints[index].dataset.baseCy = glints[index].getAttribute('cy');
        }
    });

    document.addEventListener('mousemove', (e) => {
        const rect = peekingCat.getBoundingClientRect();
        if (rect.bottom < -150 || rect.top > window.innerHeight + 150) return;

        pupils.forEach((pupil, index) => {
            const eyeCircle = pupil.previousElementSibling;
            const eyeBox = (eyeCircle || pupil).getBoundingClientRect();
            const eyeCenterX = eyeBox.left + eyeBox.width / 2;
            const eyeCenterY = eyeBox.top + eyeBox.height / 2;

            const dx = e.clientX - eyeCenterX;
            const dy = e.clientY - eyeCenterY;
            const angle = Math.atan2(dy, dx);

            const maxOffset = 5;
            const distance = Math.min(maxOffset, Math.hypot(dx, dy) / 25);

            const moveX = Math.cos(angle) * distance;
            const moveY = Math.sin(angle) * distance;

            const baseCx = Number(pupil.dataset.baseCx);
            const baseCy = Number(pupil.dataset.baseCy);
            pupil.setAttribute('cx', (baseCx + moveX).toFixed(2));
            pupil.setAttribute('cy', (baseCy + moveY).toFixed(2));

            if (glints[index]) {
                const gBaseCx = Number(glints[index].dataset.baseCx);
                const gBaseCy = Number(glints[index].dataset.baseCy);
                glints[index].setAttribute('cx', (gBaseCx + moveX).toFixed(2));
                glints[index].setAttribute('cy', (gBaseCy + moveY).toFixed(2));
            }
        });
    });
}

// 6. След из денег за курсором
let lastTrailX = 0;
let lastTrailY = 0;
const minStep = 40;

const moneyItems = [
    { type: 'coin', label: '₴' },
    { type: 'coin', label: '$' },
    { type: 'bill', label: '100₴' },
    { type: 'coin', label: '€' },
    { type: 'bill', label: '500₴' }
];

document.addEventListener('mousemove', (e) => {
    const dist = Math.hypot(e.clientX - lastTrailX, e.clientY - lastTrailY);
    if (dist < minStep) return;

    lastTrailX = e.clientX;
    lastTrailY = e.clientY;

    const item = moneyItems[Math.floor(Math.random() * moneyItems.length)];
    const el = document.createElement('span');
    el.className = `money-trail ${item.type}`;
    el.textContent = item.label;

    const rotStart = Math.floor(Math.random() * 30) - 15;
    const rotEnd = rotStart + (Math.floor(Math.random() * 40) - 20);
    const driftX = Math.floor(Math.random() * 36) - 18;

    el.style.left = `${e.clientX}px`;
    el.style.top = `${e.clientY}px`;
    el.style.setProperty('--rot-start', `${rotStart}deg`);
    el.style.setProperty('--rot-end', `${rotEnd}deg`);
    el.style.setProperty('--drift-x', `${driftX}px`);

    document.body.appendChild(el);

    setTimeout(() => {
        el.remove();
    }, 950);
});