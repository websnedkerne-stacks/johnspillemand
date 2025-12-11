// slot_complex.js
// 5x5 online-slot med "næsten-gevinst" og stats

document.addEventListener("DOMContentLoaded", () => {
    const complexSymbols = ["🍺", "🧀", "🥖", "A", "K", "Q", "J"];
    const complexWeights = {
        "🍺": 25,
        "🧀": 20,
        "🥖": 20,
        "A": 15,
        "K": 10,
        "Q": 7,
        "J": 3   // sjældent symbol
    };

    // multipel af indsats pr. række, når der er 3+ på række (vandret)
    const complexPayouts = {
        "🍺": 3,
        "🧀": 4,
        "🥖": 4,
        "A": 5,
        "K": 8,
        "Q": 10,
        "J": 15
    };

    let balance2 = 100;
    let bet2 = 5;

    let spinCount2 = 0;
    let totalBet2 = 0;
    let totalWin2 = 0;
    let nearMissTotal = 0;

    // DOM
    const gridEl = document.getElementById("complexGrid");
    if (!gridEl) {
        console.warn("complexGrid not found – er du sikker på, at slot_complex.js kun er loaded på slot_complex.html?");
        return;
    }

    const cellEls = gridEl.querySelectorAll(".complex-cell");

    const balance2El = document.getElementById("balance2");
    const bet2El = document.getElementById("bet2");
    const lastResult2El = document.getElementById("lastResult2");

    const rtpTheo2El = document.getElementById("rtpTheo2");
    const spinCount2El = document.getElementById("spinCount2");
    const totalBet2El = document.getElementById("totalBet2");
    const totalWin2El = document.getElementById("totalWin2");
    const rtpReal2El = document.getElementById("rtpReal2");
    const nearMissCountEl = document.getElementById("nearMissCount");

    const johnSpeech2El = document.getElementById("johnSpeech2");
    const teacherSpeechEl = document.getElementById("teacherSpeech");

    const spin2Btn = document.getElementById("spin2Btn");
    const simulate2Btn = document.getElementById("simulate2Btn");
    const bet2MinusBtn = document.getElementById("bet2Minus");
    const bet2PlusBtn = document.getElementById("bet2Plus");

    // Hjælpefunktion: tilfældigt symbol efter vægte
    function weightedRandomSymbolComplex() {
        const totalWeight = Object.values(complexWeights).reduce((a, b) => a + b, 0);
        let rnd = Math.random() * totalWeight;

        for (let sym of complexSymbols) {
            rnd -= complexWeights[sym];
            if (rnd <= 0) return sym;
        }
        return complexSymbols[0];
    }

    // Generér 5x5 grid
    function generateGrid() {
        const rows = 5;
        const cols = 5;
        const grid = [];

        for (let r = 0; r < rows; r++) {
            const row = [];
            for (let c = 0; c < cols; c++) {
                row.push(weightedRandomSymbolComplex());
            }
            grid.push(row);
        }
        return grid;
    }

    // Evaluér grid: returner {win, nearMisses}
    function evaluateGrid(grid) {
        const rows = 5;
        const cols = 5;
        let winMultiple = 0;
        let nearMisses = 0;

        // Kun vandrette linjer for enkelhed
        for (let r = 0; r < rows; r++) {
            let currentSym = grid[r][0];
            let runLen = 1;

            for (let c = 1; c < cols; c++) {
                if (grid[r][c] === currentSym) {
                    runLen++;
                } else {
                    // afslut tidligere run
                    if (runLen >= 3) {
                        winMultiple += complexPayouts[currentSym] * (runLen - 2);
                    } else if (runLen === 2) {
                        nearMisses++;
                    }
                    currentSym = grid[r][c];
                    runLen = 1;
                }
            }
            // sidste run i rækken
            if (runLen >= 3) {
                winMultiple += complexPayouts[currentSym] * (runLen - 2);
            } else if (runLen === 2) {
                nearMisses++;
            }
        }

        return { winMultiple, nearMisses };
    }

    // Opdater UI-stats
    function updateStats2() {
        balance2El.textContent = balance2.toFixed(0);
        bet2El.textContent = bet2.toFixed(0);

        spinCount2El.textContent = spinCount2;
        totalBet2El.textContent = totalBet2.toFixed(0);
        totalWin2El.textContent = totalWin2.toFixed(0);
        nearMissCountEl.textContent = nearMissTotal;

        const rtpReal = totalBet2 > 0 ? (totalWin2 / totalBet2) * 100 : 0;
        rtpReal2El.textContent = rtpReal.toFixed(1) + " %";
    }

    // Johns og lærerens kommentarer
    function updateSpeeches2(win, nearMisses) {
        if (spinCount2 === 0) {
            johnSpeech2El.textContent = "Det her ser jo meget sjovere ud end skolens gamle maskine…";
            teacherSpeechEl.textContent = "Grafikken ændrer ikke din sandsynlighed. Det gør bare oplevelsen mere intens.";
            return;
        }

        if (nearMisses > 0 && win === 0) {
            johnSpeech2El.textContent = `Argh, jeg var jo lige ved at ramme! ${nearMisses} gange på det spin.`;
            teacherSpeechEl.textContent = "Næsten-gevinst er et bevidst designgreb. Det får dig til at føle, at du er tæt på – men matematikken er uændret.";
        } else if (win > 0) {
            if (win >= bet2 * 10) {
                johnSpeech2El.textContent = "Kæmpe gevinst! Jeg føler mig genial – måske jeg lige skal spille lidt mere?";
                teacherSpeechEl.textContent = "Store gevinster sker sjældent, men fylder meget i hukommelsen. Det gør tabene lettere at glemme.";
            } else {
                johnSpeech2El.textContent = "Nice, en gevinst! Det føles som om spillet er “varmt”.";
                teacherSpeechEl.textContent = "Små gevinster kan skjule, at din samlede saldo falder. Kig på tallene, ikke kun følelsen.";
            }
        } else {
            johnSpeech2El.textContent = "Hmm… mange spins uden gevinst. Men det må da snart vende?";
            teacherSpeechEl.textContent = "Tanken om at 'det snart vender' er en klassisk gambler’s fallacy. Sandsynligheden nulstilles hver gang.";
        }
    }

    // Ét spin (med UI)
    function spinComplex(showUI = true) {
        if (bet2 > balance2) {
            lastResult2El.textContent = "Du har ikke nok saldo til dette bet.";
            return 0;
        }

        balance2 -= bet2;
        totalBet2 += bet2;
        spinCount2++;

        const grid = generateGrid();
        const { winMultiple, nearMisses } = evaluateGrid(grid);
        const win = bet2 * winMultiple;

        balance2 += win;
        totalWin2 += win;
        nearMissTotal += nearMisses;

        if (showUI) {
            // tegn grid
            const rows = 5;
            const cols = 5;
            if (cellEls.length !== rows * cols) {
                console.warn("Forventede 25 celler, men fandt:", cellEls.length);
            }
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const idx = r * cols + c;
                    if (!cellEls[idx]) continue;
                    cellEls[idx].textContent = grid[r][c];
                }
            }

            if (win > 0) {
                lastResult2El.textContent = `Du vandt ${win} kr. på dette spin (${nearMisses} næsten-gevinst(er)).`;
            } else {
                lastResult2El.textContent = `Ingen gevinst. Du havde ${nearMisses} næsten-gevinst(er).`;
            }

            updateStats2();
            updateSpeeches2(win, nearMisses);
        } else {
            updateStats2();
        }

        return win;
    }

    // Simulér mange spins
    function simulateComplex(count = 100) {
        for (let i = 0; i < count; i++) {
            if (balance2 < bet2) break;
            spinComplex(false);
        }
        lastResult2El.textContent = "Simulation færdig. Kig på RTP og antal næsten-gevinst for at se, hvad der egentlig skete.";
        updateSpeeches2(0, 0);
    }

    // Teoretisk RTP (approksimation via sampling)
    function estimateRTP(samples = 3000) {
        let totalBet = 0;
        let totalWin = 0;

        for (let i = 0; i < samples; i++) {
            const grid = generateGrid();
            const { winMultiple } = evaluateGrid(grid);
            totalBet += 1;
            totalWin += winMultiple; // indsats = 1
        }

        const rtp = (totalWin / totalBet) * 100;
        return rtp.toFixed(1) + " % (estimat)";
    }

    // EVENTS
    spin2Btn.addEventListener("click", () => {
        spinComplex(true);
    });

    simulate2Btn.addEventListener("click", () => {
        simulateComplex(100);
    });

    bet2MinusBtn.addEventListener("click", () => {
        bet2 = Math.max(1, bet2 - 1);
        updateStats2();
    });

    bet2PlusBtn.addEventListener("click", () => {
        bet2 = Math.min(50, bet2 + 1);
        updateStats2();
    });

    // INIT
    function initComplex() {
        balance2El.textContent = balance2.toFixed(0);
        bet2El.textContent = bet2.toFixed(0);
        rtpTheo2El.textContent = estimateRTP(2000);
        updateStats2();
        updateSpeeches2(0, 0);
    }
    initComplex();
});
