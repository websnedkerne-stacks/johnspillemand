// Nøgle til localStorage
const STORAGE_KEY = 'john_overblik_log';

// Hjælpefunktion – læs/gem data
function loadLog() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

function saveLog(log) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
}

// Formater dato til kort label (dd/mm)
function formatDateLabel(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('da-DK', { day: '2-digit', month: '2-digit' });
}

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('ov-date');
    const playedInput = document.getElementById('ov-played');
    const moneyInput = document.getElementById('ov-money');
    const timeInput = document.getElementById('ov-time');
    const feelBeforeInput = document.getElementById('ov-feel-before');
    const feelAfterInput = document.getElementById('ov-feel-after');

    const saveBtn = document.getElementById('ov-save');
    const clearBtn = document.getElementById('ov-clear');
    const logBody = document.getElementById('ov-log-body');
    const summaryEl = document.getElementById('ov-summary');
    const chartBarsEl = document.getElementById('ov-chart-bars');

    // Sæt dato til i dag
    const today = new Date();
    dateInput.value = today.toISOString().slice(0, 10);

    let log = loadLog();

    function renderLog() {
        // Sorter efter dato faldende
        log.sort((a, b) => (a.date < b.date ? 1 : -1));

        logBody.innerHTML = '';
        const maxRows = 20;
        log.slice(0, maxRows).forEach(entry => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formatDateLabel(entry.date)}</td>
                <td>${entry.played}</td>
                <td>${entry.money}</td>
                <td>${entry.time}</td>
                <td>${entry.feelBefore}</td>
                <td>${entry.feelAfter}</td>
            `;
            logBody.appendChild(tr);
        });
    }

    function renderSummaryAndChart() {
        if (!log.length) {
            summaryEl.innerHTML = '<li>Ingen data endnu. Start med at gemme et tjek-ind.</li>';
            chartBarsEl.innerHTML = '';
            return;
        }

        // Totaler for de seneste 7 dage
        const last7 = [...log]
            .sort((a, b) => (a.date < b.date ? 1 : -1))
            .slice(0, 7)
            .reverse(); // ældst -> nyest for graf

        const totalMoney = last7.reduce((sum, e) => sum + (Number(e.money) || 0), 0);
        const totalTime = last7.reduce((sum, e) => sum + (Number(e.time) || 0), 0);
        const playedDays = last7.filter(e => e.played === 'ja').length;

        summaryEl.innerHTML = `
            <li><strong>Dage med spil (seneste 7 dage):</strong> ${playedDays}</li>
            <li><strong>Samlet forbrug i kr (7 dage):</strong> ${totalMoney}</li>
            <li><strong>Samlet tid brugt (minutter, 7 dage):</strong> ${totalTime}</li>
        `;

        // Simple bar-chart på penge
        const maxMoney = last7.reduce((max, e) => {
            const val = Number(e.money) || 0;
            return val > max ? val : max;
        }, 0) || 1;

        chartBarsEl.innerHTML = '';
        last7.forEach(e => {
            const val = Number(e.money) || 0;
            const heightPercent = Math.max(5, (val / maxMoney) * 100); // min 5% så man kan se søjlen
            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            bar.innerHTML = `
                <div class="chart-bar-inner" style="height:${heightPercent}%;"></div>
                <div class="chart-bar-label">${formatDateLabel(e.date)}</div>
            `;
            chartBarsEl.appendChild(bar);
        });
    }

    saveBtn.addEventListener('click', () => {
        const date = dateInput.value;
        if (!date) {
            alert('Vælg en dato.');
            return;
        }

        const entry = {
            date,
            played: playedInput.value,
            money: Number(moneyInput.value) || 0,
            time: Number(timeInput.value) || 0,
            feelBefore: feelBeforeInput.value,
            feelAfter: feelAfterInput.value
        };

        // Fjern evt. eksisterende entry for samme dato
        log = log.filter(e => e.date !== date);
        log.push(entry);
        saveLog(log);

        renderLog();
        renderSummaryAndChart();
    });

    clearBtn.addEventListener('click', () => {
        const ok = confirm('Er du sikker på, at du vil slette alle registreringer?');
        if (!ok) return;
        log = [];
        saveLog(log);
        renderLog();
        renderSummaryAndChart();
    });

    // Første render
    renderLog();
    renderSummaryAndChart();
});
