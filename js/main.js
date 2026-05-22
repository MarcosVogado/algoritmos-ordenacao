/* =========================================================
   Main — Navegação de slides + inicialização
   ========================================================= */

(function () {

    const slidesContainer = document.getElementById('slidesContainer');
    const slides = document.querySelectorAll('.slide');
    const totalSlides = slides.length;
    const navDots = document.getElementById('navDots');
    const navCounter = document.getElementById('navCounter');
    const progressBar = document.getElementById('progressBar');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');

    let current = 1;

    function buildDots() {
        navDots.innerHTML = '';
        for (let i = 1; i <= totalSlides; i++) {
            const dot = document.createElement('button');
            dot.className = 'nav-dot';
            dot.title = `Slide ${i}`;
            dot.addEventListener('click', () => goTo(i));
            navDots.appendChild(dot);
        }
    }

    function goTo(n) {
        if (n < 1 || n > totalSlides) return;
        current = n;
        slidesContainer.style.transform = `translateX(-${(n - 1) * 100}vw)`;
        navCounter.textContent = `${n} / ${totalSlides}`;
        progressBar.style.width = `${(n / totalSlides) * 100}%`;

        navDots.querySelectorAll('.nav-dot').forEach((d, i) => {
            d.classList.toggle('active', i + 1 === n);
        });

        slides.forEach((s, i) => s.classList.toggle('active', i + 1 === n));

        btnPrev.disabled = n === 1;
        btnNext.disabled = n === totalSlides;
    }

    btnPrev.addEventListener('click', () => goTo(current - 1));
    btnNext.addEventListener('click', () => goTo(current + 1));

    document.addEventListener('keydown', (e) => {
        if (['ArrowRight', 'PageDown', ' '].includes(e.key)) {
            // Não interferir se foco está em input
            if (e.target.matches('input, select, textarea')) return;
            e.preventDefault();
            goTo(current + 1);
        } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
            if (e.target.matches('input, select, textarea')) return;
            e.preventDefault();
            goTo(current - 1);
        } else if (e.key === 'Home') {
            goTo(1);
        } else if (e.key === 'End') {
            goTo(totalSlides);
        }
    });

    /* ---------- Passo a passo do Insertion Sort (slide 3) ---------- */

    function renderInsertionSteps() {
        const container = document.getElementById('insertionStepDemo');
        if (!container) return;
        const input = [5, 2, 4, 6, 1, 3];
        const n = input.length;
        const arr = input.slice();
        const frames = [];

        // Frame inicial
        frames.push({
            label: 'Início',
            arr: arr.slice(),
            sorted: [0],
            current: null,
            compare: [],
            note: 'O primeiro elemento (5) é considerado já ordenado.'
        });

        for (let i = 1; i < n; i++) {
            const key = arr[i];
            let j = i - 1;
            frames.push({
                label: `i = ${i}`,
                arr: arr.slice(),
                sorted: range(0, i - 1),
                current: i,
                compare: [],
                note: `Chave = ${key}. Compara com a porção ordenada.`
            });

            while (j >= 0 && arr[j] > key) {
                frames.push({
                    label: `i = ${i}`,
                    arr: arr.slice(),
                    sorted: range(0, i - 1).filter(k => k !== j),
                    current: i,
                    compare: [j],
                    note: `${arr[j]} > ${key} → desloca ${arr[j]} para a direita.`
                });
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
            frames.push({
                label: `i = ${i}`,
                arr: arr.slice(),
                sorted: range(0, i),
                current: null,
                compare: [],
                note: `Inserido ${key} na posição ${j + 1}.`
            });
        }

        frames.push({
            label: 'Fim',
            arr: arr.slice(),
            sorted: range(0, n - 1),
            current: null,
            compare: [],
            note: 'Lista totalmente ordenada.'
        });

        // Renderizar cada frame como uma linha
        container.innerHTML = '';
        frames.forEach((f) => {
            const row = document.createElement('div');
            row.className = 'step-row';

            const label = document.createElement('span');
            label.className = 'step-row-label';
            label.textContent = f.label;
            row.appendChild(label);

            f.arr.forEach((val, idx) => {
                const cell = document.createElement('div');
                cell.className = 'step-cell';
                if (f.sorted.includes(idx)) cell.classList.add('sorted');
                if (f.current === idx) cell.classList.add('current');
                if (f.compare.includes(idx)) cell.classList.add('compare');
                cell.textContent = val;
                row.appendChild(cell);
            });

            const note = document.createElement('span');
            note.className = 'step-note';
            note.textContent = f.note;
            row.appendChild(note);

            container.appendChild(row);
        });
    }

    function range(a, b) {
        const out = [];
        for (let i = a; i <= b; i++) out.push(i);
        return out;
    }

    /* ---------- Inicialização ---------- */

    document.addEventListener('DOMContentLoaded', () => {
        buildDots();
        goTo(1);
        renderInsertionSteps();

        // Carregar lista original no slide 9
        const orig = document.getElementById('listaOriginal');
        if (orig) orig.textContent = DEMANDA_LIST.join(', ');

        // Inicializar visualizador
        Visualizer.init();

        // Gráfico de complexidade
        if (typeof Chart !== 'undefined') {
            Benchmark.renderComplexityChart();
        }

        // Botão de benchmark
        const btnBenchmark = document.getElementById('btnBenchmark');
        if (btnBenchmark) btnBenchmark.addEventListener('click', Benchmark.execute);

        // Highlight Prism (caso ainda não tenha rodado)
        if (window.Prism) Prism.highlightAll();
    });
})();
