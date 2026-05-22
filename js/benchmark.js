/* =========================================================
   Benchmark — implementações puras (sem overhead de tracking)
   ========================================================= */

const Benchmark = (() => {

    /* ---------- Implementações puras ---------- */

    function pureInsertion(a) {
        for (let i = 1; i < a.length; i++) {
            const k = a[i];
            let j = i - 1;
            while (j >= 0 && a[j] > k) { a[j + 1] = a[j]; j--; }
            a[j + 1] = k;
        }
        return a;
    }

    function pureBubble(a) {
        const n = a.length;
        for (let i = 0; i < n - 1; i++) {
            let trocou = false;
            for (let j = 0; j < n - i - 1; j++) {
                if (a[j] > a[j + 1]) {
                    const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                    trocou = true;
                }
            }
            if (!trocou) break;
        }
        return a;
    }

    function pureSelection(a) {
        const n = a.length;
        for (let i = 0; i < n - 1; i++) {
            let m = i;
            for (let j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;
            if (m !== i) { const t = a[i]; a[i] = a[m]; a[m] = t; }
        }
        return a;
    }

    function pureComb(a) {
        const n = a.length;
        let gap = n;
        const shrink = 1.3;
        let sorted = false;
        while (!sorted) {
            gap = Math.floor(gap / shrink);
            if (gap <= 1) { gap = 1; sorted = true; }
            for (let i = 0; i + gap < n; i++) {
                if (a[i] > a[i + gap]) {
                    const t = a[i]; a[i] = a[i + gap]; a[i + gap] = t;
                    sorted = false;
                }
            }
        }
        return a;
    }

    function pureShell(a) {
        const n = a.length;
        for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
            for (let i = gap; i < n; i++) {
                const tmp = a[i];
                let j = i;
                while (j >= gap && a[j - gap] > tmp) { a[j] = a[j - gap]; j -= gap; }
                a[j] = tmp;
            }
        }
        return a;
    }

    function pureQuick(a) {
        function qs(lo, hi) {
            if (lo >= hi) return;
            const pv = a[hi];
            let i = lo - 1;
            for (let j = lo; j < hi; j++) {
                if (a[j] <= pv) {
                    i++;
                    const t = a[i]; a[i] = a[j]; a[j] = t;
                }
            }
            const t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
            qs(lo, i); qs(i + 2, hi);
        }
        qs(0, a.length - 1);
        return a;
    }

    function pureMerge(a) {
        function ms(lo, hi) {
            if (lo >= hi) return;
            const mid = (lo + hi) >> 1;
            ms(lo, mid);
            ms(mid + 1, hi);
            const left = a.slice(lo, mid + 1);
            const right = a.slice(mid + 1, hi + 1);
            let i = 0, j = 0, k = lo;
            while (i < left.length && j < right.length) {
                a[k++] = left[i] <= right[j] ? left[i++] : right[j++];
            }
            while (i < left.length) a[k++] = left[i++];
            while (j < right.length) a[k++] = right[j++];
        }
        ms(0, a.length - 1);
        return a;
    }

    function pureHeap(a) {
        const n = a.length;
        function heapify(size, root) {
            let largest = root;
            const l = 2 * root + 1, r = 2 * root + 2;
            if (l < size && a[l] > a[largest]) largest = l;
            if (r < size && a[r] > a[largest]) largest = r;
            if (largest !== root) {
                const t = a[root]; a[root] = a[largest]; a[largest] = t;
                heapify(size, largest);
            }
        }
        for (let i = (n >> 1) - 1; i >= 0; i--) heapify(n, i);
        for (let i = n - 1; i > 0; i--) {
            const t = a[0]; a[0] = a[i]; a[i] = t;
            heapify(i, 0);
        }
        return a;
    }

    function pureRadix(a) {
        const n = a.length;
        if (n === 0) return a;
        let max = a[0];
        for (let i = 1; i < n; i++) if (a[i] > max) max = a[i];
        let exp = 1;
        while (Math.floor(max / exp) > 0) {
            const output = new Array(n);
            const count = new Array(10).fill(0);
            for (let i = 0; i < n; i++) count[Math.floor(a[i] / exp) % 10]++;
            for (let i = 1; i < 10; i++) count[i] += count[i - 1];
            for (let i = n - 1; i >= 0; i--) {
                const d = Math.floor(a[i] / exp) % 10;
                output[--count[d]] = a[i];
            }
            for (let i = 0; i < n; i++) a[i] = output[i];
            exp *= 10;
        }
        return a;
    }

    function pureCounting(a) {
        const n = a.length;
        if (n === 0) return a;
        let max = a[0], min = a[0];
        for (let i = 1; i < n; i++) {
            if (a[i] > max) max = a[i];
            if (a[i] < min) min = a[i];
        }
        const range = max - min + 1;
        const count = new Array(range).fill(0);
        for (let i = 0; i < n; i++) count[a[i] - min]++;
        let k = 0;
        for (let i = 0; i < range; i++) {
            while (count[i]-- > 0) a[k++] = i + min;
        }
        return a;
    }

    function pureBucket(a) {
        const n = a.length;
        if (n === 0) return a;
        let max = a[0], min = a[0];
        for (let i = 1; i < n; i++) {
            if (a[i] > max) max = a[i];
            if (a[i] < min) min = a[i];
        }
        const bc = Math.max(1, Math.floor(Math.sqrt(n)));
        const range = (max - min + 1) / bc;
        const buckets = Array.from({ length: bc }, () => []);
        for (let i = 0; i < n; i++) {
            const idx = Math.min(bc - 1, Math.floor((a[i] - min) / range));
            buckets[idx].push(a[i]);
        }
        let k = 0;
        for (const b of buckets) {
            pureInsertion(b);
            for (const v of b) a[k++] = v;
        }
        return a;
    }

    const algorithms = {
        insertion: { name: 'Insertion Sort', fn: pureInsertion, color: '#58a6ff' },
        bubble:    { name: 'Bubble Sort',    fn: pureBubble,    color: '#f0883e' },
        selection: { name: 'Selection Sort', fn: pureSelection, color: '#d29922' },
        comb:      { name: 'Comb Sort',      fn: pureComb,      color: '#db61a2' },
        shell:     { name: 'Shell Sort',     fn: pureShell,     color: '#a371f7' },
        quick:     { name: 'Quick Sort',     fn: pureQuick,     color: '#3fb950' },
        merge:     { name: 'Merge Sort',     fn: pureMerge,     color: '#79c0ff' },
        heap:      { name: 'Heap Sort',      fn: pureHeap,      color: '#bc8cff' },
        radix:     { name: 'Radix Sort',     fn: pureRadix,     color: '#f778ba' },
        counting:  { name: 'Counting Sort',  fn: pureCounting,  color: '#56d364' },
        bucket:    { name: 'Bucket Sort',    fn: pureBucket,    color: '#ffa657' }
    };

    /* ---------- Execução do benchmark ---------- */

    function measure(fn, input, runs = 200) {
        // Aquecimento
        fn(input.slice());
        const t0 = performance.now();
        for (let i = 0; i < runs; i++) fn(input.slice());
        const t1 = performance.now();
        return (t1 - t0) / runs;
    }

    function run(input) {
        const results = [];
        for (const key of Object.keys(algorithms)) {
            const info = algorithms[key];
            const time = measure(info.fn, input);
            const sorted = info.fn(input.slice());
            results.push({
                key,
                name: info.name,
                color: info.color,
                time,
                sorted
            });
        }
        return results;
    }

    /* ---------- Renderização ---------- */

    let chartInstance = null;

    function renderChart(results) {
        const ctx = document.getElementById('benchmarkChart');
        if (!ctx) return;
        const sorted = results.slice().sort((a, b) => a.time - b.time);

        if (chartInstance) chartInstance.destroy();

        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: sorted.map(r => r.name),
                datasets: [{
                    label: 'Tempo médio (ms) — 200 execuções',
                    data: sorted.map(r => r.time),
                    backgroundColor: sorted.map(r => r.color),
                    borderColor: sorted.map(r => r.color),
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#e6edf3' } },
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.parsed.x.toFixed(4)} ms`
                        }
                    }
                },
                scales: {
                    x: {
                        title: { display: true, text: 'Tempo médio (ms)', color: '#8b949e' },
                        ticks: { color: '#8b949e' },
                        grid: { color: '#30363d' }
                    },
                    y: {
                        ticks: { color: '#e6edf3' },
                        grid: { color: '#30363d' }
                    }
                }
            }
        });
    }

    function renderComplexityChart() {
        const ctx = document.getElementById('complexityChart');
        if (!ctx) return;

        const ns = [];
        for (let n = 1; n <= 30; n++) ns.push(n);

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ns,
                datasets: [
                    { label: 'O(n) — melhor caso', data: ns.map(n => n), borderColor: '#3fb950', backgroundColor: 'rgba(63,185,80,.1)', tension: .3 },
                    { label: 'O(n log n)', data: ns.map(n => n * Math.log2(n || 1)), borderColor: '#58a6ff', backgroundColor: 'rgba(88,166,255,.1)', tension: .3 },
                    { label: 'O(n²) — médio/pior caso', data: ns.map(n => n * n), borderColor: '#f85149', backgroundColor: 'rgba(248,81,73,.1)', tension: .3 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#e6edf3', font: { size: 11 } } },
                    title: { display: true, text: 'Crescimento das funções de complexidade', color: '#8b949e', font: { size: 12 } }
                },
                scales: {
                    x: { ticks: { color: '#8b949e' }, grid: { color: '#30363d' }, title: { display: true, text: 'n (tamanho da entrada)', color: '#8b949e' } },
                    y: { ticks: { color: '#8b949e' }, grid: { color: '#30363d' }, title: { display: true, text: 'operações', color: '#8b949e' } }
                }
            }
        });
    }

    /* ---------- API pública ---------- */

    function execute() {
        const status = document.getElementById('benchmarkStatus');
        if (status) status.textContent = 'Executando…';

        // Executar de forma assíncrona para não travar UI
        setTimeout(() => {
            const results = run(DEMANDA_LIST);
            renderChart(results);

            // Renderizar listas
            const orig = document.getElementById('listaOriginal');
            const ord  = document.getElementById('listaOrdenada');
            if (orig) orig.textContent = DEMANDA_LIST.join(', ');
            if (ord) ord.textContent = results[0].sorted.join(', ');

            if (status) {
                const fastest = results.slice().sort((a, b) => a.time - b.time)[0];
                status.textContent = `Concluído — mais rápido: ${fastest.name} (${fastest.time.toFixed(4)} ms)`;
            }
        }, 50);
    }

    return { execute, renderComplexityChart };
})();
