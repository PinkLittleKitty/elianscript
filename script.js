
document.addEventListener('DOMContentLoaded', () => {
    const MAPPING = {
        // Cycle 1
        'A': { borders: ['T', 'R'], cycle: 1 },
        'B': { borders: ['T', 'R', 'B'], cycle: 1 },
        'C': { borders: ['R', 'B'], cycle: 1 },
        'D': { borders: ['T', 'R', 'L'], cycle: 1 },
        'E': { borders: ['T', 'R', 'B', 'L'], cycle: 1 },
        'F': { borders: ['R', 'B', 'L'], cycle: 1 },
        'G': { borders: ['T', 'L'], cycle: 1 },
        'H': { borders: ['T', 'B', 'L'], cycle: 1 },
        'I': { borders: ['B', 'L'], cycle: 1 },
        // Cycle 2
        'J': { borders: ['T', 'R'], cycle: 2 },
        'K': { borders: ['T', 'R', 'B'], cycle: 2 },
        'L': { borders: ['R', 'B'], cycle: 2 },
        'M': { borders: ['T', 'R', 'L'], cycle: 2 },
        'N': { borders: ['T', 'R', 'B', 'L'], cycle: 2 },
        'O': { borders: ['R', 'B', 'L'], cycle: 2 },
        'P': { borders: ['T', 'L'], cycle: 2 },
        'Q': { borders: ['T', 'B', 'L'], cycle: 2 },
        'R': { borders: ['B', 'L'], cycle: 2 },
        // Cycle 3
        'S': { borders: ['T', 'R'], cycle: 3 },
        'T': { borders: ['T', 'R', 'B'], cycle: 3 },
        'U': { borders: ['R', 'B'], cycle: 3 },
        'V': { borders: ['T', 'R', 'L'], cycle: 3 },
        'W': { borders: ['T', 'R', 'B', 'L'], cycle: 3 },
        'X': { borders: ['R', 'B', 'L'], cycle: 3 },
        'Y': { borders: ['T', 'L'], cycle: 3 },
        'Z': { borders: ['T', 'B', 'L'], cycle: 3 }
    };


    const tabs = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(tab.dataset.tab).classList.add('active');
        });
    });

    const canvas = document.getElementById('ElianCanvas');
    const ctx = canvas.getContext('2d');
    const textInput = document.getElementById('TextInput');
    const strokeWidthInput = document.getElementById('StrokeWidth');
    const letterSpacingInput = document.getElementById('LetterSpacing');
    const showGridInput = document.getElementById('ShowGrid');

    const state = {
        text: textInput.value,
        strokeWidth: parseInt(strokeWidthInput.value),
        spacing: parseInt(letterSpacingInput.value),
        showGrid: showGridInput.checked
    };

    function resizeCanvas() {
        const parent = canvas.parentElement;
        canvas.width = 800;
        canvas.height = 600;
        draw();
    }
    resizeCanvas();

    textInput.addEventListener('input', (e) => {
        state.text = e.target.value;
        draw();
    });

    strokeWidthInput.addEventListener('input', (e) => {
        state.strokeWidth = parseInt(e.target.value);
        draw();
    });

    letterSpacingInput.addEventListener('input', (e) => {
        state.spacing = parseInt(e.target.value);
        draw();
    });

    showGridInput.addEventListener('change', (e) => {
        state.showGrid = e.target.checked;
        draw();
    });


    const decoderOutput = document.getElementById('DecoderOutput');
    const keyboardGrid = document.getElementById('KeyboardGrid');
    const clearDecoderBtn = document.getElementById('ClearDecoder');

    function initKeyboard() {
        keyboardGrid.innerHTML = '';

        const charsByBox = {};
        Object.keys(MAPPING).forEach(char => {
            const glyph = MAPPING[char];
            let boxId = 0;
            const b = glyph.borders.slice().sort().join('');
            if (b === 'RT') boxId = 1; // A J S
            else if (b === 'BRT') boxId = 2; // B K T
            else if (b === 'BR') boxId = 3; // C L U
            else if (b === 'LRT') boxId = 4; // D M V
            else if (b === 'BLRT') boxId = 5; // E N W
            else if (b === 'BLR') boxId = 6; // F O X
            else if (b === 'LT') boxId = 7; // G P Y
            else if (b === 'BLT') boxId = 8; // H Q Z
            else if (b === 'BL') boxId = 9; // I R

            if (!charsByBox[boxId]) charsByBox[boxId] = [];
            charsByBox[boxId].push(char);
        });

        const visualOrder = [3, 6, 9, 2, 5, 8, 1, 4, 7];

        visualOrder.forEach(boxId => {
            const groupDiv = document.createElement('div');
            groupDiv.className = 'key-group';

            const chars = charsByBox[boxId];
            if (chars) {
                chars.sort((a, b) => MAPPING[a].cycle - MAPPING[b].cycle);

                chars.forEach(char => {
                    const btn = createKeyButton(char);
                    groupDiv.appendChild(btn);
                });
            }
            keyboardGrid.appendChild(groupDiv);
        });
    }

    function createKeyButton(char) {
        const btn = document.createElement('button');
        btn.className = 'key-btn';

        const cvs = document.createElement('canvas');
        cvs.width = 40;
        cvs.height = 40;
        const c = cvs.getContext('2d');

        c.strokeStyle = '#f8fafc';
        c.lineWidth = 3;
        c.lineCap = 'round';
        c.lineJoin = 'round';

        const glyph = MAPPING[char];
        const s = 18;
        const cx = 20;
        const cy = 20;

        let h = s;
        if (glyph.cycle > 1) h = s * 1.5;

        const l = cx - s / 2;
        const r = cx + s / 2;
        const t = cy - h / 2;
        const b = cy + h / 2;

        c.beginPath();
        if (glyph.borders.includes('T')) { c.moveTo(l, t); c.lineTo(r, t); }
        if (glyph.borders.includes('B')) { c.moveTo(l, b); c.lineTo(r, b); }
        if (glyph.borders.includes('L')) { c.moveTo(l, t); c.lineTo(l, b); }
        if (glyph.borders.includes('R')) { c.moveTo(r, t); c.lineTo(r, b); }
        c.stroke();

        if (glyph.cycle === 3) {
            c.fillStyle = '#f8fafc';
            c.beginPath();
            c.arc(cx, cy, 2.5, 0, Math.PI * 2);
            c.fill();
        }

        btn.appendChild(cvs);
        btn.innerHTML += `<span class="key-label">${char}</span>`;

        btn.addEventListener('click', () => {
            decoderOutput.value += char;
        });

        return btn;
    }

    initKeyboard();

    clearDecoderBtn.addEventListener('click', () => {
        decoderOutput.value = '';
    });


    function draw() {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = state.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const text = state.text.toUpperCase();

        const baseSize = 50;
        const padding = state.spacing;
        const lineHeight = baseSize * 2.5;

        let cursorX = padding;
        let cursorY = padding + baseSize;

        const maxWidth = canvas.width - padding;

        if (state.showGrid) {
            drawGridDebug(ctx, canvas.width, canvas.height, padding, lineHeight);
        }

        for (let i = 0; i < text.length; i++) {
            const char = text[i];

            if (char === ' ' || char === '\n') {
                cursorX += baseSize;
                if (cursorX > maxWidth - baseSize || char === '\n') {
                    cursorX = padding;
                    cursorY += lineHeight;
                }
                continue;
            }

            const glyph = MAPPING[char];
            if (glyph) {
                if (cursorX + baseSize > maxWidth) {
                    cursorX = padding;
                    cursorY += lineHeight;
                }

                drawGlyph(ctx, cursorX, cursorY, baseSize, glyph, char);
                cursorX += baseSize + (padding / 2);
            }
        }
    }

    function drawGlyph(ctx, x, y, size, glyph, char) {

        const s = size;
        const half = s / 2;

        let width = s;
        let height = s;

        if (glyph.cycle > 1) {
            height = s * 1.5;
        }

        const cx = x + s / 2;
        const cy = y + s / 2;

        const left = cx - width / 2;
        const right = cx + width / 2;
        const top = cy - height / 2;
        const bottom = cy + height / 2;

        ctx.beginPath();

        if (glyph.borders.includes('T')) {
            ctx.moveTo(left, top);
            ctx.lineTo(right, top);
        }
        if (glyph.borders.includes('B')) {
            ctx.moveTo(left, bottom);
            ctx.lineTo(right, bottom);
        }
        if (glyph.borders.includes('L')) {
            ctx.moveTo(left, top);
            ctx.lineTo(left, bottom);
        }
        if (glyph.borders.includes('R')) {
            ctx.moveTo(right, top);
            ctx.lineTo(right, bottom);
        }
        ctx.stroke();

        if (glyph.cycle === 3) {
            ctx.beginPath();
            ctx.fillStyle = ctx.strokeStyle;
            ctx.arc(cx, cy, state.strokeWidth * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function drawGridDebug(ctx, w, h, padding, lh) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;

        for (let y = padding + lh / 2; y < h; y += lh) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }
    }

});

