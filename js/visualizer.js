/* =========================================================
   Visualizador de Ordenação
   Consome passos gerados por algorithms.js e renderiza barras.
   ========================================================= */

const Visualizer = (() => {

    const state = {
        array: [],
        steps: [],
        stepIndex: 0,
        timer: null,
        playing: false,
        speed: 60,           // 1..100
        algorithm: 'insertion',
        startTime: 0,
        elapsed: 0,
        bars: [],            // referências aos elementos DOM
        compareCount: 0,
        swapCount: 0,
    };

    const els = {};

    function init() {
        els.barsContainer = document.getElementById('vizBars');
        els.algoSelect    = document.getElementById('algoSelect');
        els.sizeInput     = document.getElementById('sizeInput');
        els.speedInput    = document.getElementById('speedInput');
        els.manualInput   = document.getElementById('manualInput');
        els.btnRandom     = document.getElementById('btnRandom');
        els.btnDemanda    = document.getElementById('btnDemanda');
        els.btnApplyManual= document.getElementById('btnApplyManual');
        els.btnPlay       = document.getElementById('btnPlay');
        els.btnPause      = document.getElementById('btnPause');
        els.btnStep       = document.getElementById('btnStep');
        els.btnReset      = document.getElementById('btnReset');
        els.statCompare   = document.getElementById('statComparisons');
        els.statSwaps     = document.getElementById('statSwaps');
        els.statAccesses  = document.getElementById('statAccesses');
        els.statTime      = document.getElementById('statTime');

        els.btnRandom.addEventListener('click', generateRandom);
        els.btnDemanda.addEventListener('click', loadDemanda);
        els.btnApplyManual.addEventListener('click', applyManual);
        els.btnPlay.addEventListener('click', play);
        els.btnPause.addEventListener('click', pause);
        els.btnStep.addEventListener('click', stepOnce);
        els.btnReset.addEventListener('click', reset);
        els.algoSelect.addEventListener('change', () => {
            state.algorithm = els.algoSelect.value;
            prepareSteps();
        });
        els.speedInput.addEventListener('input', () => {
            state.speed = parseInt(els.speedInput.value, 10);
        });
        els.sizeInput.addEventListener('change', generateRandom);

        // Estado inicial
        state.algorithm = els.algoSelect.value;
        state.speed = parseInt(els.speedInput.value, 10);
        generateRandom();
    }

    function generateRandom() {
        const size = clamp(parseInt(els.sizeInput.value, 10) || 30, 5, 100);
        els.sizeInput.value = size;
        const arr = [];
        for (let i = 0; i < size; i++) arr.push(Math.floor(Math.random() * 95) + 5);
        setArray(arr);
    }

    function loadDemanda() {
        setArray(DEMANDA_LIST.slice(0, 50)); // primeiros 50 para visualização clara
        els.sizeInput.value = 50;
    }

    function applyManual() {
        const raw = els.manualInput.value.trim();
        if (!raw) return;
        const nums = raw.split(/[\s,;]+/).map(Number).filter(n => !isNaN(n));
        if (nums.length < 2) {
            alert('Informe pelo menos 2 números separados por vírgula ou espaço.');
            return;
        }
        setArray(nums);
        els.sizeInput.value = nums.length;
    }

    function setArray(arr) {
        state.array = arr.slice();
        prepareSteps();
    }

    function prepareSteps() {
        stop();
        state.stepIndex = 0;
        state.elapsed = 0;

        const result = Algorithms.run(state.algorithm, state.array);
        state.steps = result.steps;

        resetStats();
        renderBars(state.array, {});
        els.btnPlay.disabled = false;
        els.btnPause.disabled = true;
    }

    function renderBars(arr, highlight) {
        els.barsContainer.innerHTML = '';
        const max = Math.max(...arr, 1);

        state.bars = arr.map((v, idx) => {
            const bar = document.createElement('div');
            bar.className = 'viz-bar';
            bar.style.height = `${(v / max) * 100}%`;
            applyHighlight(bar, idx, highlight);
            if (arr.length <= 30) {
                const label = document.createElement('span');
                label.className = 'viz-bar-label';
                label.textContent = v;
                bar.appendChild(label);
            }
            els.barsContainer.appendChild(bar);
            return bar;
        });
    }

    function applyHighlight(bar, idx, h) {
        bar.classList.remove('compare', 'swap', 'pivot', 'sorted', 'current');
        if (h.sorted && h.sorted.includes(idx)) bar.classList.add('sorted');
        if (h.highlight && h.highlight.includes(idx)) bar.classList.add('current');
        if (h.current === idx) bar.classList.add('current');
        if (h.pivot === idx) bar.classList.add('pivot');
        if (h.compare && h.compare.includes(idx)) bar.classList.add('compare');
        if (h.swap && h.swap.includes(idx)) bar.classList.add('swap');
    }

    function applyStep(step) {
        const max = Math.max(...step.arr, 1);
        for (let i = 0; i < step.arr.length; i++) {
            const bar = state.bars[i];
            if (!bar) continue;
            bar.style.height = `${(step.arr[i] / max) * 100}%`;
            const label = bar.querySelector('.viz-bar-label');
            if (label) label.textContent = step.arr[i];
            applyHighlight(bar, i, step);
        }
    }

    function play() {
        if (state.stepIndex >= state.steps.length) reset();
        state.playing = true;
        els.btnPlay.disabled = true;
        els.btnPause.disabled = false;
        state.startTime = performance.now() - state.elapsed;
        tick();
    }

    function pause() {
        state.playing = false;
        els.btnPlay.disabled = false;
        els.btnPause.disabled = true;
        if (state.timer) { clearTimeout(state.timer); state.timer = null; }
        state.elapsed = performance.now() - state.startTime;
    }

    function stop() {
        state.playing = false;
        if (state.timer) { clearTimeout(state.timer); state.timer = null; }
        els.btnPlay.disabled = false;
        els.btnPause.disabled = true;
    }

    function reset() {
        stop();
        state.stepIndex = 0;
        state.elapsed = 0;
        resetStats();
        renderBars(state.array, {});
    }

    function tick() {
        if (!state.playing) return;
        if (state.stepIndex >= state.steps.length) {
            finish();
            return;
        }
        stepOnce(true);
        const delay = computeDelay();
        state.timer = setTimeout(tick, delay);
    }

    function stepOnce(internal = false) {
        if (state.stepIndex >= state.steps.length) {
            finish();
            return;
        }
        const step = state.steps[state.stepIndex];
        applyStep(step);
        updateStats(step);
        state.stepIndex++;
        if (!internal) {
            state.elapsed = performance.now() - (state.startTime || performance.now());
            els.statTime.textContent = `${Math.round(state.elapsed)} ms`;
        } else {
            els.statTime.textContent = `${Math.round(performance.now() - state.startTime)} ms`;
        }
        if (state.stepIndex >= state.steps.length) finish();
    }

    function finish() {
        stop();
        // Marcar todas como ordenadas no render final
        if (state.steps.length > 0) {
            const last = state.steps[state.steps.length - 1];
            const allSorted = [...Array(last.arr.length).keys()];
            applyStep({ ...last, sorted: allSorted, compare: [], swap: [] });
        }
        els.btnPlay.disabled = true;
        els.btnPause.disabled = true;
    }

    function computeDelay() {
        // speed 1 = devagar (~200ms), speed 100 = rápido (~1ms)
        const inv = 101 - state.speed;
        // Curva exponencial para sensação melhor
        return Math.max(1, Math.round(inv * inv / 50));
    }

    function resetStats() {
        state.compareCount = 0;
        state.swapCount = 0;
        els.statCompare.textContent = '0';
        els.statSwaps.textContent = '0';
        els.statAccesses.textContent = '0';
        els.statTime.textContent = '0 ms';
    }

    function updateStats(step) {
        if (step.compare && step.compare.length > 0) state.compareCount++;
        if (step.swap && step.swap.length > 0) state.swapCount++;
        els.statCompare.textContent = state.compareCount;
        els.statSwaps.textContent = state.swapCount;
    }

    function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

    return { init };
})();

/* =========================================================
   Lista da demanda (100 números)
   ========================================================= */
const DEMANDA_LIST = [
    432, 809, 213, 725, 37, 960, 578, 63, 921, 145,
    689, 281, 506, 955, 194, 374, 820, 62, 890, 485,
    786, 911, 394, 178, 627, 902, 420, 579, 733, 96,
    311, 654, 250, 771, 9, 624, 712, 135, 505, 884,
    445, 688, 77, 912, 721, 390, 538, 893, 470, 679,
    1, 869, 302, 946, 561, 144, 790, 422, 769, 57,
    899, 308, 687, 469, 237, 630, 961, 36, 578, 799,
    180, 628, 886, 298, 835, 62, 974, 214, 518, 746,
    132, 899, 243, 511, 798, 235, 681, 61, 918, 375,
    692, 993, 183, 553, 846, 24, 954, 286, 647, 129
];
