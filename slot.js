// slot.js

// SYMBOLER, VÆGTE & GEVINSTER
const symbols = ["🍒", "💰", "⭐", "⚠️", "🎭", "👑"];
// Sandsynligheder styres med vægte – høje tal = hyppigere
const weights = {
    "🍒": 40,  // lav gevinst, ofte
    "💰": 25,
    "⭐": 15,
    "⚠️": 30,  // "nitten" / tab
    "🎭": 20,
    "👑": 5    // sjælden høj gevinst
};
// Gevinst som multipel af indsats ved 3 ens
const payouts = {
    "🍒": 2,
    "💰": 5,
    "⭐": 10,
    "⚠️": 0,
    "🎭": 1,
    "👑": 20
};

let balance = 100;
let bet = 5;

let spinCount = 0;
let totalBet = 0;
let totalWin = 0;

// DOM referencer
const reelEls = [
    document.getElementById("reel1"),
    document.getElementById("reel2"),
    document.getElementById("reel3")
];
const balanceEl = document.getElementById("balance");
const betEl = document.getElementById("bet");
const lastResultEl = document.getElementById("lastResult");
const johnSpeechEl = document.getElementById("johnSpeech");

const rtpTheoEl = document.getElementById("rtpTheo");
const spinCountEl = document.getElementById("spinCount");
const totalBetEl = document.getElementById("totalBet");
const totalWinEl = document.getElementById("totalWin");
const rtpRealEl = document.getElementById("rtpReal");

const spinBtn = document.getElementById("spinBtn");
const simulateBtn = document.getElementById("simulateBtn");
const betMinusBtn = document.getElementById("betMinus");
const betPlusBtn = document.getElementById("betPlus");

// Hjælpefunktion: tilfældigt symbol efter vægte
function weightedRandomSymbol() {
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    let rnd = Math.random() * totalWeight;

    for (let sym of symbols) {
        rnd -= weights[sym];
        if (rnd <= 0) return sym;
    }
    return symbols[0]; // fallback
}

// Beregn teoretisk RTP (for indsats = 1)
function calculateTheoreticalRTP() {
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    let expectedReturn = 0;

    for (let sym of symbols) {
        const p = Math.pow(weights[sym] / totalWeight, 3); // 3 hjul, uafhængige
        expectedReturn += p * payouts[sym];
    }

    const rtp = (expectedReturn / 1) * 100;
    return rtp.toFixed(1) + " %";
}

// Opdater statistikker i UI
function updateStatsUI() {
    balanceEl.textContent = balance.toFixed(0);
    betEl.textContent = bet.toFixed(0);

    spinCountEl.textContent = spinCount;
    totalBetEl.textContent = totalBet.toFixed(0);
    totalWinEl.textContent = totalWin.toFixed(0);

    const rtpReal = totalBet > 0 ? (totalWin / totalBet) * 100 : 0;
    rtpRealEl.textContent = rtpReal.toFixed(1) + " %";
}

// Johns reaktioner
function updateJohnSpeech(win, netChange) {
    if (spinCount === 0) {
        johnSpeechEl.textContent = "Lad os se, hvad der sker, hvis jeg bare spiller lidt…";
        return;
    }

    if (win === 0 && netChange < 0) {
        if (spinCount < 10) {
            johnSpeechEl.textContent = "Okay, bare uheldigt… det vender nok snart. Tror jeg.";
        } else if (balance <= 0) {
            johnSpeechEl.textContent = "Øhm… min saldo er væk. Men spillet vil gerne have, at jeg fortsætter.";
        } else {
            johnSpeechEl.textContent = "Jeg taber lidt ad gangen, men det føles ikke så slemt… tallene siger noget andet.";
        }
    } else if (win > 0 && netChange > 0) {
        if (win >= bet * 10) {
            johnSpeechEl.textContent = "Sygt! Stor gevinst! Men… hvis jeg spiller videre, får de det nok hele tilbage.";
        } else {
            johnSpeechEl.textContent = "Nice, en lille gevinst! Det føles godt – men dækker den alle de tabte spins?";
        }
    } else if (win > 0 && netChange <= 0) {
        johnSpeechEl.textContent = "Jeg vandt, men er stadig samlet i minus. Ret typisk, faktisk.";
    } else {
        johnSpeechEl.textContent = "Matematikken er ligeglad med mine følelser. Huset har altid kanten.";
    }
}

// Ét spin
function spinOnce(showInUI = true) {
    if (bet > balance) {
        lastResultEl.textContent = "Du har ikke nok saldo til dette bet.";
        return 0;
    }

    balance -= bet;
    totalBet += bet;
    spinCount++;

    // Tilfældige symboler
    const results = [
        weightedRandomSymbol(),
        weightedRandomSymbol(),
        weightedRandomSymbol()
    ];

    let win = 0;
    if (results[0] === results[1] && results[1] === results[2]) {
        win = bet * payouts[results[0]];
        balance += win;
        totalWin += win;
    }

    if (showInUI) {
        // Opdater reels
        reelEls.forEach((el, i) => {
            el.textContent = results[i];
        });

        // Tekst om spin
        if (win > 0) {
            lastResultEl.textContent = `Du ramte ${results[0]} ${results[1]} ${results[2]} og vandt ${win} kr.`;
        } else {
            lastResultEl.textContent = `Ingen gevinst denne gang. Du tabte ${bet} kr.`;
        }

        updateStatsUI();
        updateJohnSpeech(win, win - bet);
    } else {
        // kun statistik (bruges ved simulation)
        updateStatsUI();
    }

    return win;
}

// SIMULÉR 100 SPINS (uden UI-anim.)
function simulateSpins(count = 100) {
    for (let i = 0; i < count; i++) {
        if (balance < bet) break;
        spinOnce(false);
    }
    lastResultEl.textContent = `Du har nu simuleret 100 spins (eller indtil saldoen slap op). Se på tallene i boksen til højre.`;
    updateJohnSpeech(0, 0);
}

// EVENT HANDLERS
spinBtn.addEventListener("click", () => {
    spinOnce(true);
});

simulateBtn.addEventListener("click", () => {
    simulateSpins(100);
});

betMinusBtn.addEventListener("click", () => {
    bet = Math.max(1, bet - 1);
    updateStatsUI();
});

betPlusBtn.addEventListener("click", () => {
    bet = Math.min(50, bet + 1);
    updateStatsUI();
});

// INIT
function init() {
    rtpTheoEl.textContent = calculateTheoreticalRTP();
    updateStatsUI();
    updateJohnSpeech(0, 0);
}
init();
