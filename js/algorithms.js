/* =========================================================
   Algoritmos de Ordenação — Implementações com geração de passos
   Cada algoritmo retorna { steps[], comparisons, swaps, accesses }
   Cada step descreve o estado para o visualizador renderizar.
   ========================================================= */

const Algorithms = (() => {

    /**
     * Tracker: acumula passos e contadores conforme o algoritmo opera.
     * Cada step contém um snapshot do array e flags de destaque.
     */
    class Tracker {
        constructor(arr) {
            this.arr = arr.slice();
            this.steps = [];
            this.comparisons = 0;
            this.swaps = 0;
            this.accesses = 0;
            this.sorted = new Set();
        }

        snapshot(extras = {}) {
            this.steps.push({
                arr: this.arr.slice(),
                compare: extras.compare || [],
                swap: extras.swap || [],
                pivot: extras.pivot ?? null,
                current: extras.current ?? null,
                sorted: [...this.sorted],
                highlight: extras.highlight || [],
                msg: extras.msg || ''
            });
        }

        read(i) {
            this.accesses++;
            return this.arr[i];
        }

        write(i, value) {
            this.accesses++;
            this.arr[i] = value;
        }

        compare(i, j) {
            this.comparisons++;
            this.snapshot({ compare: [i, j] });
            return this.arr[i] - this.arr[j];
        }

        swap(i, j) {
            this.swaps++;
            this.accesses += 4;
            const tmp = this.arr[i];
            this.arr[i] = this.arr[j];
            this.arr[j] = tmp;
            this.snapshot({ swap: [i, j] });
        }

        markSorted(i) {
            this.sorted.add(i);
        }

        markAllSorted() {
            for (let i = 0; i < this.arr.length; i++) this.sorted.add(i);
            this.snapshot({});
        }

        result() {
            return {
                steps: this.steps,
                comparisons: this.comparisons,
                swaps: this.swaps,
                accesses: this.accesses,
                final: this.arr.slice()
            };
        }
    }

    /* ===========================
       1. INSERTION SORT
       =========================== */
    function insertion(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;
        t.markSorted(0);
        t.snapshot({});

        for (let i = 1; i < n; i++) {
            const key = t.read(i);
            let j = i - 1;
            t.snapshot({ current: i, msg: `Chave = ${key}` });

            while (j >= 0) {
                t.comparisons++;
                t.snapshot({ compare: [j, i], current: i });
                if (t.arr[j] > key) {
                    t.accesses += 2;
                    t.arr[j + 1] = t.arr[j];
                    t.swaps++;
                    t.snapshot({ swap: [j, j + 1], current: i });
                    j--;
                } else {
                    break;
                }
            }
            t.write(j + 1, key);
            t.markSorted(i);
            // Reordenar conjunto de sorted: todos de 0..i agora estão ordenados entre si
            for (let k = 0; k <= i; k++) t.markSorted(k);
            t.snapshot({});
        }

        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       2. BUBBLE SORT
       =========================== */
    function bubble(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;

        for (let i = 0; i < n - 1; i++) {
            let trocou = false;
            for (let j = 0; j < n - i - 1; j++) {
                t.comparisons++;
                t.snapshot({ compare: [j, j + 1] });
                if (t.arr[j] > t.arr[j + 1]) {
                    t.swap(j, j + 1);
                    trocou = true;
                }
            }
            t.markSorted(n - i - 1);
            if (!trocou) {
                for (let k = 0; k <= n - i - 1; k++) t.markSorted(k);
                break;
            }
        }

        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       3. SELECTION SORT
       =========================== */
    function selection(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;

        for (let i = 0; i < n - 1; i++) {
            let minIdx = i;
            t.snapshot({ current: i, highlight: [minIdx] });

            for (let j = i + 1; j < n; j++) {
                t.comparisons++;
                t.snapshot({ compare: [j, minIdx], current: i });
                if (t.arr[j] < t.arr[minIdx]) {
                    minIdx = j;
                }
            }
            if (minIdx !== i) {
                t.swap(i, minIdx);
            }
            t.markSorted(i);
        }
        t.markSorted(n - 1);
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       4. COMB SORT
       =========================== */
    function comb(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;
        let gap = n;
        const shrink = 1.3;
        let sorted = false;

        while (!sorted) {
            gap = Math.floor(gap / shrink);
            if (gap <= 1) { gap = 1; sorted = true; }

            for (let i = 0; i + gap < n; i++) {
                t.comparisons++;
                t.snapshot({ compare: [i, i + gap] });
                if (t.arr[i] > t.arr[i + gap]) {
                    t.swap(i, i + gap);
                    sorted = false;
                }
            }
        }
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       5. SHELL SORT
       =========================== */
    function shell(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;

        for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
            for (let i = gap; i < n; i++) {
                const tmp = t.read(i);
                let j = i;
                t.snapshot({ current: i, msg: `gap=${gap}` });

                while (j >= gap) {
                    t.comparisons++;
                    t.snapshot({ compare: [j - gap, i], current: j });
                    if (t.arr[j - gap] > tmp) {
                        t.accesses += 2;
                        t.arr[j] = t.arr[j - gap];
                        t.swaps++;
                        t.snapshot({ swap: [j, j - gap] });
                        j -= gap;
                    } else break;
                }
                t.write(j, tmp);
                t.snapshot({});
            }
        }
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       6. QUICK SORT
       =========================== */
    function quick(arr) {
        const t = new Tracker(arr);

        function qs(lo, hi) {
            if (lo >= hi) {
                if (lo === hi) t.markSorted(lo);
                return;
            }
            const pivotVal = t.read(hi);
            t.snapshot({ pivot: hi });
            let i = lo - 1;

            for (let j = lo; j < hi; j++) {
                t.comparisons++;
                t.snapshot({ compare: [j, hi], pivot: hi });
                if (t.arr[j] <= pivotVal) {
                    i++;
                    if (i !== j) t.swap(i, j);
                }
            }
            t.swap(i + 1, hi);
            const p = i + 1;
            t.markSorted(p);
            qs(lo, p - 1);
            qs(p + 1, hi);
        }

        qs(0, t.arr.length - 1);
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       7. MERGE SORT
       =========================== */
    function merge(arr) {
        const t = new Tracker(arr);

        function mergeRange(lo, mid, hi) {
            const left = t.arr.slice(lo, mid + 1);
            const right = t.arr.slice(mid + 1, hi + 1);
            t.accesses += left.length + right.length;
            let i = 0, j = 0, k = lo;

            while (i < left.length && j < right.length) {
                t.comparisons++;
                t.snapshot({ compare: [lo + i, mid + 1 + j], highlight: rangeArr(lo, hi) });
                if (left[i] <= right[j]) {
                    t.arr[k] = left[i];
                    t.accesses++;
                    t.snapshot({ swap: [k], highlight: rangeArr(lo, hi) });
                    i++;
                } else {
                    t.arr[k] = right[j];
                    t.accesses++;
                    t.snapshot({ swap: [k], highlight: rangeArr(lo, hi) });
                    j++;
                }
                k++;
            }
            while (i < left.length) {
                t.arr[k] = left[i];
                t.accesses++;
                t.snapshot({ swap: [k], highlight: rangeArr(lo, hi) });
                i++; k++;
            }
            while (j < right.length) {
                t.arr[k] = right[j];
                t.accesses++;
                t.snapshot({ swap: [k], highlight: rangeArr(lo, hi) });
                j++; k++;
            }
        }

        function ms(lo, hi) {
            if (lo >= hi) return;
            const mid = Math.floor((lo + hi) / 2);
            ms(lo, mid);
            ms(mid + 1, hi);
            mergeRange(lo, mid, hi);
        }

        ms(0, t.arr.length - 1);
        t.markAllSorted();
        return t.result();
    }

    function rangeArr(lo, hi) {
        const out = [];
        for (let i = lo; i <= hi; i++) out.push(i);
        return out;
    }

    /* ===========================
       8. HEAP SORT
       =========================== */
    function heap(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;

        function heapify(size, root) {
            let largest = root;
            const l = 2 * root + 1;
            const r = 2 * root + 2;

            if (l < size) {
                t.comparisons++;
                t.snapshot({ compare: [l, largest], highlight: [root] });
                if (t.arr[l] > t.arr[largest]) largest = l;
            }
            if (r < size) {
                t.comparisons++;
                t.snapshot({ compare: [r, largest], highlight: [root] });
                if (t.arr[r] > t.arr[largest]) largest = r;
            }
            if (largest !== root) {
                t.swap(root, largest);
                heapify(size, largest);
            }
        }

        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);

        for (let i = n - 1; i > 0; i--) {
            t.swap(0, i);
            t.markSorted(i);
            heapify(i, 0);
        }
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       9. RADIX SORT (LSD, base 10)
       =========================== */
    function radix(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;
        if (n === 0) return t.result();

        let max = t.arr[0];
        for (let i = 1; i < n; i++) {
            t.comparisons++;
            if (t.arr[i] > max) max = t.arr[i];
        }

        let exp = 1;
        while (Math.floor(max / exp) > 0) {
            const output = new Array(n).fill(0);
            const count = new Array(10).fill(0);

            for (let i = 0; i < n; i++) {
                const digit = Math.floor(t.arr[i] / exp) % 10;
                count[digit]++;
                t.accesses++;
                t.snapshot({ highlight: [i], msg: `dígito ${digit} (exp=${exp})` });
            }
            for (let i = 1; i < 10; i++) count[i] += count[i - 1];

            for (let i = n - 1; i >= 0; i--) {
                const digit = Math.floor(t.arr[i] / exp) % 10;
                output[count[digit] - 1] = t.arr[i];
                count[digit]--;
                t.accesses += 2;
            }

            for (let i = 0; i < n; i++) {
                t.arr[i] = output[i];
                t.accesses++;
                t.snapshot({ swap: [i], msg: `exp=${exp}` });
            }
            exp *= 10;
        }
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       10. COUNTING SORT
       =========================== */
    function counting(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;
        if (n === 0) return t.result();

        let max = t.arr[0], min = t.arr[0];
        for (let i = 1; i < n; i++) {
            if (t.arr[i] > max) max = t.arr[i];
            if (t.arr[i] < min) min = t.arr[i];
        }
        const range = max - min + 1;
        const count = new Array(range).fill(0);

        for (let i = 0; i < n; i++) {
            count[t.arr[i] - min]++;
            t.accesses++;
            t.snapshot({ highlight: [i], msg: `contando ${t.arr[i]}` });
        }
        for (let i = 1; i < range; i++) count[i] += count[i - 1];

        const output = new Array(n);
        for (let i = n - 1; i >= 0; i--) {
            output[count[t.arr[i] - min] - 1] = t.arr[i];
            count[t.arr[i] - min]--;
        }
        for (let i = 0; i < n; i++) {
            t.arr[i] = output[i];
            t.accesses++;
            t.snapshot({ swap: [i] });
        }
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       11. BUCKET SORT
       =========================== */
    function bucket(arr) {
        const t = new Tracker(arr);
        const n = t.arr.length;
        if (n === 0) return t.result();

        let max = t.arr[0], min = t.arr[0];
        for (let i = 1; i < n; i++) {
            if (t.arr[i] > max) max = t.arr[i];
            if (t.arr[i] < min) min = t.arr[i];
        }
        const bucketCount = Math.max(1, Math.floor(Math.sqrt(n)));
        const range = (max - min + 1) / bucketCount;
        const buckets = Array.from({ length: bucketCount }, () => []);

        for (let i = 0; i < n; i++) {
            const idx = Math.min(bucketCount - 1, Math.floor((t.arr[i] - min) / range));
            buckets[idx].push(t.arr[i]);
            t.accesses++;
            t.snapshot({ highlight: [i], msg: `bucket ${idx}` });
        }

        // Insertion sort dentro de cada bucket
        for (const b of buckets) {
            for (let i = 1; i < b.length; i++) {
                const key = b[i];
                let j = i - 1;
                while (j >= 0 && b[j] > key) {
                    b[j + 1] = b[j];
                    j--;
                    t.comparisons++;
                    t.swaps++;
                }
                b[j + 1] = key;
            }
        }

        let k = 0;
        for (const b of buckets) {
            for (const v of b) {
                t.arr[k] = v;
                t.accesses++;
                t.snapshot({ swap: [k] });
                k++;
            }
        }
        t.markAllSorted();
        return t.result();
    }

    /* ===========================
       Registry público
       =========================== */
    const registry = {
        insertion: { name: 'Insertion Sort', fn: insertion, complexity: 'O(n²)' },
        bubble:    { name: 'Bubble Sort',    fn: bubble,    complexity: 'O(n²)' },
        selection: { name: 'Selection Sort', fn: selection, complexity: 'O(n²)' },
        comb:      { name: 'Comb Sort',      fn: comb,      complexity: 'O(n²/2^p)' },
        shell:     { name: 'Shell Sort',     fn: shell,     complexity: 'O(n log² n)' },
        quick:     { name: 'Quick Sort',     fn: quick,     complexity: 'O(n log n)' },
        merge:     { name: 'Merge Sort',     fn: merge,     complexity: 'O(n log n)' },
        heap:      { name: 'Heap Sort',      fn: heap,      complexity: 'O(n log n)' },
        radix:     { name: 'Radix Sort',     fn: radix,     complexity: 'O(d·n)' },
        counting:  { name: 'Counting Sort',  fn: counting,  complexity: 'O(n+k)' },
        bucket:    { name: 'Bucket Sort',    fn: bucket,    complexity: 'O(n+k)' }
    };

    function run(name, arr) {
        const entry = registry[name];
        if (!entry) throw new Error(`Algoritmo desconhecido: ${name}`);
        return entry.fn(arr);
    }

    function info(name) {
        return registry[name];
    }

    function all() {
        return Object.keys(registry);
    }

    return { run, info, all, registry };
})();
