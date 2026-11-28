// ══════════════════════════════════════════════════════════════════════════════
//  DFS Graph Visualizer — Canvas + Events + Render Loop
//  Matches BFS Graph Visualizer patterns exactly
// ══════════════════════════════════════════════════════════════════════════════

import { THEMES, colA } from '../trees/AVLTree.js';
import { codeSnippets } from '../../data/algorithmData.js';
import { attachTouchGestures, cameraHints } from '../../infrastructure/canvas/touchGestures.js';
import { getThemeColor } from '../../infrastructure/canvas/themeColors.js';

const SPEED_MULTIPLIERS = [0.6, 1.2, 2.5];
const NODE_R = 22;
const NODE_COLOR_TOKENS = [
  ['--chart-1', '#5aa0ff', '#82a9e8'],
  ['--chart-2', '#37be73', '#6fcf97'],
  ['--chart-3', '#ff913c', '#f2c078'],
  ['--chart-4', '#b450f0', '#a78bfa'],
  ['--chart-5', '#f54b82', '#ef8585'],
  ['--chart-6', '#2dc3c8', '#b9a0ff'],
];

export function initDFSVisualizer(container) {
  container.innerHTML = '';
  container.style.display = 'flex';
  container.style.height = '100%';

  // Side panel
  const panel = document.createElement('aside');
  panel.className = 'tree-panel';
  panel.innerHTML = `
    <div class="tree-panel-title">
      <span class="tree-title-main">DFS Graph</span>
      <span class="tree-title-sub">Visualizer</span>
      <span class="tree-title-edition">Educational Edition</span>
    </div>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">GRAPH SETUP</div>
      <div class="tree-gen-row">
        <label>Nodes:</label>
        <input class="tree-rand-input" id="dfs-node-count" type="number" min="3" max="20" value="6"/>
        <button class="tree-btn tree-btn-green sm" id="dfs-btn-create">Create</button>
      </div>
      <div class="tree-tip">Then click nodes to add edges (source → target)</div>
    </section>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">EDGE MODE</div>
      <div class="tree-speed-row">
        <button class="tree-speed-btn active" data-dir="undirected">Undirected</button>
        <button class="tree-speed-btn" data-dir="directed">Directed</button>
      </div>
    </section>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">DFS TRAVERSAL</div>
      <div class="tree-gen-row">
        <label>Start:</label>
        <input class="tree-rand-input" id="dfs-start-node" type="number" min="0" value="0" style="width:50px"/>
        <button class="tree-btn tree-btn-accent sm" id="dfs-btn-start-dfs">▶ Run DFS</button>
      </div>
      <div id="dfs-stack-display" style="margin-top:8px;font-size:12px;color:var(--text-muted);min-height:20px"></div>
      <div id="dfs-path-display" style="margin-top:4px;font-size:12px;color:var(--accent);min-height:20px"></div>
    </section>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">EDGE LEGEND</div>
      <div style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--text-muted)">
        <div style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:3px;background:var(--accent);display:inline-block"></span> Tree Edge</div>
        <div style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:3px;background:var(--danger, #ff4b4b);display:inline-block"></span> Back Edge</div>
        <div style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:3px;background:var(--accent3, #48d782);display:inline-block"></span> Forward/Cross Edge</div>
      </div>
    </section>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">DRAG MODE</div>
      <div class="tree-speed-row">
        <button class="tree-speed-btn active" data-drag="edges">Move with Edges</button>
        <button class="tree-speed-btn" data-drag="node">Move Node Only</button>
      </div>
    </section>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">CODE TRACE</div>
      <div class="tree-gen-row">
        <label style="flex:1;font-size:13px;color:var(--text)">Show Code Panel</label>
        <label class="tree-toggle" style="position:relative;display:inline-block;width:34px;height:20px;">
          <input type="checkbox" id="dfs-trace-toggle" checked style="opacity:0;width:0;height:0;" />
          <span class="tree-toggle-slider" style="position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background-color:var(--border);transition:.4s;border-radius:20px;"></span>
        </label>
      </div>
    </section>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">EXPORT / PRINT</div>
      <button class="tree-btn tree-btn-ghost sm" id="dfs-btn-adj-list">Print Adjacency List</button>
      <button class="tree-btn tree-btn-ghost sm" id="dfs-btn-adj-matrix">Print Adjacency Matrix</button>
    </section>
    <hr class="tree-divider"/>
    <section class="tree-section">
      <div class="tree-section-label">ANIMATION SPEED</div>
      <div class="tree-speed-row">
        <button class="tree-speed-btn active" data-speed="0">Slow</button>
        <button class="tree-speed-btn" data-speed="1">Normal</button>
        <button class="tree-speed-btn" data-speed="2">Fast</button>
      </div>
    </section>
    <section class="tree-section">
      <button class="tree-btn tree-btn-danger-dim sm" id="dfs-btn-reset">Reset Graph</button>
      <button class="tree-btn tree-btn-danger sm" id="dfs-btn-clear">Clear Graph</button>
    </section>
    <div class="tree-status-bar">
      <div class="tree-status-title">STATUS</div>
      <div class="tree-stat-line1" id="dfs-stat1">Graph Ready</div>
      <div class="tree-stat-line2" id="dfs-stat2">Create graph, then add edges</div>
    </div>
  `;

  // Canvas area
  const hints = cameraHints();
  const canvasWrap = document.createElement('main');
  canvasWrap.className = 'tree-canvas-wrap';
  canvasWrap.innerHTML = `
    <canvas class="tree-canvas" id="dfs-canvas" role="img" aria-label="DFS Graph Visualization Canvas"></canvas>
    <div aria-live="polite" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;" id="dfs-aria-live"></div>
    <div class="tree-live-stats">
      <div class="tree-ls-label">LIVE STATS</div>
      <div class="tree-ls-nodes" id="dfs-ls-nodes">Nodes: 0</div>
      <div class="tree-ls-edges" id="dfs-ls-edges">Edges: 0</div>
      <div class="tree-ls-dfs" id="dfs-ls-dfs">DFS: Not Started</div>
    </div>
    <div class="tree-hints">${hints.touch ? `Tap nodes to add edges &nbsp;|&nbsp; ${hints.pan} &nbsp;|&nbsp; ${hints.zoom} &nbsp;|&nbsp; ${hints.reset}` : `Click nodes to add edges &nbsp;|&nbsp; Drag to move &nbsp;|&nbsp; ${hints.zoom} &nbsp;|&nbsp; ${hints.pan}`}</div>
    <div class="tree-popup" id="dfs-popup" style="display:none">
      <span class="tree-popup-msg" id="dfs-popup-msg"></span>
      <div class="tree-popup-progress" id="dfs-popup-progress"></div>
    </div>
    <div class="tree-popup" id="dfs-export-popup" style="display:none;top:80px;max-width:400px;max-height:300px;overflow:auto">
      <span class="tree-popup-msg" id="dfs-export-msg"></span>
    </div>
    <div class="tree-code-panel" id="dfs-code-panel">
      <div class="tree-code-header">
        <span class="tree-code-title">⟨/⟩ Code Trace</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="tree-code-lang-bar" id="dfs-code-lang-bar">
            <button class="tree-code-lang-btn active" data-lang="js">JS</button>
            <button class="tree-code-lang-btn" data-lang="python">Python</button>
            <button class="tree-code-lang-btn" data-lang="cpp">C++</button>
          </div>
          <button class="tree-code-close-btn" id="dfs-code-close" title="Close">✕</button>
        </div>
      </div>
      <div class="tree-code-progress-wrap"><div class="tree-code-progress-bar" id="dfs-code-progress"></div></div>
      <div class="tree-code-step-msg" id="dfs-code-step-msg">Perform an operation to see code trace</div>
      <pre class="tree-code-pre"><code id="dfs-code-lines"></code></pre>
    </div>
  `;

  container.appendChild(panel);
  container.appendChild(canvasWrap);

  const canvas = canvasWrap.querySelector('#dfs-canvas');
  const ctx = canvas.getContext('2d');
  let speedIdx = 0;
  let destroyed = false;
  let dfsActive = false; // Guard against concurrent DFS executions

  // Graph state
  const graph = {
    nodes: [],
    edges: [],
    edgeTypes: new Map(), // key: "from-to", value: 'tree'|'back'|'forward'
    directed: false,
    dragMode: 'edges',
    nodeCount: 0,
    pendingEdgeStart: null,
    dfsRunning: false,
    dfsStack: [],
    dfsVisited: new Set(),
    dfsPath: [],
    dfsCurrent: null,
    time: 0,
    discoveryTime: {},
    finishTime: {},
  };

  const cam = { x: 0, y: 0, zoom: 1, offsetX: 0, offsetY: 0 };
  let camReady = false;
  let isPanning = false, dragStartX = 0, dragStartY = 0, lastClickTime = 0;
  let draggedNode = null, draggedNodeOffset = { x: 0, y: 0 };

  let popupTimer = 0, popupMaxT = 0;
  const popupEl = canvasWrap.querySelector('#dfs-popup');
  const popupMsg = canvasWrap.querySelector('#dfs-popup-msg');
  const popupProg = canvasWrap.querySelector('#dfs-popup-progress');

  function showPopup(msg, color, dur = 3.5) {
    popupMsg.textContent = msg;
    const ariaLive = canvasWrap.querySelector('#dfs-aria-live');
    if (ariaLive) ariaLive.textContent = msg;
    popupEl.style.setProperty('--popup-border', color);
    popupEl.style.borderColor = color;
    popupEl.style.display = 'block';
    popupEl.style.opacity = '1';
    popupProg.style.width = '100%';
    popupProg.style.background = color;
    popupTimer = dur; popupMaxT = dur;
  }

  function tickPopup(dt) {
    if (popupTimer <= 0) return;
    popupTimer = Math.max(0, popupTimer - dt);
    const frac = popupMaxT > 0 ? popupTimer / popupMaxT : 0;
    const fade = Math.min(1, popupTimer * 3);
    popupEl.style.opacity = fade.toFixed(3);
    popupProg.style.width = (frac * 100).toFixed(1) + '%';
    if (popupTimer <= 0) popupEl.style.display = 'none';
  }

  function setStatus(l1, l2) {
    panel.querySelector('#dfs-stat1').textContent = l1;
    panel.querySelector('#dfs-stat2').textContent = l2;
  }

  const liveNodeCount = canvasWrap.querySelector('#dfs-ls-nodes');
  const liveEdgeCount = canvasWrap.querySelector('#dfs-ls-edges');
  const liveDfsStatus = canvasWrap.querySelector('#dfs-ls-dfs');

  function updateLiveStats() {
    const nodes = `Nodes: ${graph.nodes.length}`;
    const edges = `Edges: ${graph.edges.length}`;
    const dfs = graph.dfsRunning
      ? `DFS: ${graph.dfsCurrent !== null ? 'Running...' : 'Starting...'}`
      : 'DFS: Not Started';
    if (liveNodeCount.textContent !== nodes) liveNodeCount.textContent = nodes;
    if (liveEdgeCount.textContent !== edges) liveEdgeCount.textContent = edges;
    if (liveDfsStatus.textContent !== dfs) liveDfsStatus.textContent = dfs;
  }

  function getT() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return isLight ? THEMES.light : THEMES.night;
  }

  function resizeCanvas() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    canvas.width = w * devicePixelRatio;
    canvas.height = h * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    if (!camReady) resetCamera();
  }

  function resetCamera() {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    cam.offsetX = W * 0.5; cam.offsetY = H * 0.5;
    cam.x = 0; cam.y = 0; cam.zoom = 1; camReady = true;
  }

  const onResize = () => { if (!destroyed) resizeCanvas(); };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);
  resizeCanvas();
  requestAnimationFrame(() => { if (!destroyed) resizeCanvas(); });

  // ── Code Panel Logic ────────────────────────────────────────────────────
  const codeLinesEl = canvasWrap.querySelector('#dfs-code-lines');
  const codeStepMsgEl = canvasWrap.querySelector('#dfs-code-step-msg');
  const codeLangBar = canvasWrap.querySelector('#dfs-code-lang-bar');
  const codeProgressBar = canvasWrap.querySelector('#dfs-code-progress');
  const codePanel = canvasWrap.querySelector('#dfs-code-panel');
  const codeCloseBtn = canvasWrap.querySelector('#dfs-code-close');
  let currentLang = 'js';
  let traceEnabled = true;

  const traceToggle = panel.querySelector('#dfs-trace-toggle');
  const toggleSlider = traceToggle.nextElementSibling;
  toggleSlider.style.backgroundColor = traceEnabled ? 'var(--accent)' : 'var(--border)';
  toggleSlider.innerHTML = `<span style="position:absolute;height:14px;width:14px;left:${traceEnabled?'17px':'3px'};bottom:3px;background-color:white;transition:.4s;border-radius:50%;"></span>`;

  traceToggle.addEventListener('change', () => {
    traceEnabled = traceToggle.checked;
    toggleSlider.style.backgroundColor = traceEnabled ? 'var(--accent)' : 'var(--border)';
    toggleSlider.querySelector('span').style.left = traceEnabled ? '17px' : '3px';
    if (!traceEnabled) {
      codePanel.classList.remove('visible');
    } else if (graph.dfsRunning) {
      codePanel.classList.add('visible');
    }
  });

  codeCloseBtn.addEventListener('click', () => {
    codePanel.classList.remove('visible');
    traceToggle.checked = false;
    traceEnabled = false;
    toggleSlider.style.backgroundColor = 'var(--border)';
    toggleSlider.querySelector('span').style.left = '3px';
  });

  codeLangBar.querySelectorAll('.tree-code-lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentLang = btn.dataset.lang;
      codeLangBar.querySelectorAll('.tree-code-lang-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCodeLines(-1);
    });
  });

  let currentActiveLine = -1;
  function renderCodeLines(activeLineIdx = -1, msg = null, progress = -1) {
    if (activeLineIdx !== -1) currentActiveLine = activeLineIdx;
    else activeLineIdx = currentActiveLine;

    if (msg) codeStepMsgEl.textContent = msg;
    if (progress >= 0) codeProgressBar.style.width = `${progress}%`;

    const codeObj = codeSnippets.dfs;
    const lines = codeObj[currentLang] || codeObj.js || [];
    
    codeLinesEl.innerHTML = lines.map((line, idx) => {
      const isPast = idx < activeLineIdx;
      const isActive = idx === activeLineIdx;
      let cls = 'tree-cline';
      if (isActive) cls += ' active';
      else if (isPast) cls += ' visited';
      return `<div class="${cls}">` +
             `<span class="tree-cline-num">${idx + 1}</span>` +
             `<span class="tree-cline-text">${escapeHtml(line)}</span>` +
             `</div>`;
    }).join('');

    if (activeLineIdx >= 0) {
      const activeLineEl = codeLinesEl.querySelector('.tree-cline.active');
      if (activeLineEl) activeLineEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function escapeHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // Graph operations
  function createGraph() {
    const count = parseInt(panel.querySelector('#dfs-node-count').value, 10);
    if (isNaN(count) || count < 3 || count > 20) {
      showPopup('Please enter 3-20 nodes', getThemeColor('--accent2', '#ff4b4b', '#ef8585'), 2);
      return;
    }
    graph.nodes = [];
    graph.edges = [];
    graph.edgeTypes = new Map();
    graph.nodeCount = count;
    graph.dfsRunning = false;
    dfsActive = false;
    graph.dfsStack = [];
    graph.dfsVisited = new Set();
    graph.dfsPath = [];
    graph.dfsCurrent = null;
    graph.pendingEdgeStart = null;
    graph.time = 0;
    graph.discoveryTime = {};
    graph.finishTime = {};

    const cx = 0, cy = 0, radius = Math.min(200, 60 + count * 15);
    for (let i = 0; i < count; i++) {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      graph.nodes.push({
        id: i,
        label: String(i),
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
        curX: cx + radius * Math.cos(angle),
        curY: cy + radius * Math.sin(angle),
        color: getThemeColor(...NODE_COLOR_TOKENS[i % NODE_COLOR_TOKENS.length]),
        state: 'default',
        pulseTimer: 0,
        alpha: 1, // Start fully visible
        discTime: null,
        finTime: null,
      });
    }

    showPopup(`Created graph with ${count} nodes`, getThemeColor('--accent3', '#48d782', '#6fcf97'), 2);
    setStatus('Graph Created', 'Add edges, then click ▶ Run DFS');
    const startInput = panel.querySelector('#dfs-start-node');
    if (startInput) startInput.max = count - 1;
    panel.querySelector('#dfs-stack-display').textContent = '';
    panel.querySelector('#dfs-path-display').textContent = '';
  }

  function addEdge(fromId, toId) {
    if (fromId === toId) return;
    const exists = graph.edges.some(e =>
      (e.from === fromId && e.to === toId) ||
      (!graph.directed && e.from === toId && e.to === fromId)
    );
    if (exists) return;

    graph.edges.push({ from: fromId, to: toId });
    const label = graph.directed ? `${fromId}→${toId}` : `${fromId}–${toId}`;
    showPopup(`Added edge: ${label}`, getThemeColor('--info', '#5aa0ff', '#82a9e8'), 2);
    setStatus('Edge Added', label);
  }

  function resetGraph() {
    graph.edges = [];
    graph.edgeTypes = new Map();
    graph.dfsRunning = false;
    dfsActive = false;
    graph.dfsStack = [];
    graph.dfsVisited = new Set();
    graph.dfsPath = [];
    graph.dfsCurrent = null;
    graph.pendingEdgeStart = null;
    graph.time = 0;
    graph.discoveryTime = {};
    graph.finishTime = {};
    graph.nodes.forEach(n => {
      n.state = 'default';
      n.pulseTimer = 0;
      n.discTime = null;
      n.finTime = null;
    });
    panel.querySelector('#dfs-stack-display').textContent = '';
    panel.querySelector('#dfs-path-display').textContent = '';
    showPopup('Graph reset', getThemeColor('--accent4', '#ff913c', '#f2c078'), 2);
    setStatus('Graph Reset', 'Ready for new edges');
  }

  function clearGraph() {
    graph.nodes = [];
    graph.edges = [];
    graph.edgeTypes = new Map();
    graph.nodeCount = 0;
    graph.dfsRunning = false;
    dfsActive = false;
    graph.dfsStack = [];
    graph.dfsVisited = new Set();
    graph.dfsPath = [];
    graph.dfsCurrent = null;
    graph.pendingEdgeStart = null;
    graph.time = 0;
    graph.discoveryTime = {};
    graph.finishTime = {};
    panel.querySelector('#dfs-stack-display').textContent = '';
    panel.querySelector('#dfs-path-display').textContent = '';
    canvasWrap.querySelector('#dfs-export-popup').style.display = 'none';
    showPopup('Graph cleared', getThemeColor('--accent2', '#ff4b4b', '#ef8585'), 2);
    setStatus('Graph Cleared', 'Create nodes to start');
  }

  function startDFS() {
    if (graph.nodes.length === 0) {
      showPopup('Create graph first!', getThemeColor('--accent2', '#ff4b4b', '#ef8585'), 2);
      return;
    }
    if (dfsActive) {
      showPopup('DFS is already running!', getThemeColor('--accent2', '#ff4b4b', '#ef8585'), 2);
      return;
    }
    let startId = parseInt(panel.querySelector('#dfs-start-node').value, 10);
    if (isNaN(startId) || startId < 0 || startId >= graph.nodes.length) {
      startId = 0;
      panel.querySelector('#dfs-start-node').value = '0';
    }
    graph.dfsRunning = true;
    dfsActive = false;
    graph.pendingEdgeStart = null;
    runDFS(startId);
  }

  function classifyEdge(fromId, toId) {
    if (!graph.dfsVisited.has(toId)) return 'tree';
    if (!graph.finishTime[toId]) return 'back';
    if (graph.discoveryTime[fromId] < graph.discoveryTime[toId]) return 'forward';
    return 'cross';
  }

  function getEdgeColor(type) {
    const T = getT();
    if (type === 'tree') return T.accent || getThemeColor('--accent', '#5aa0ff', '#a78bfa');
    if (type === 'back') return getThemeColor('--accent2', '#ff4b4b', '#ef8585');
    return getThemeColor('--accent3', '#48d782', '#6fcf97');
  }

  async function runDFS(startId) {
    if (dfsActive) return; // Prevent concurrent executions
    dfsActive = true;

    const T = getT();

    graph.dfsStack = [startId];
    graph.dfsVisited = new Set([startId]);
    graph.dfsPath = [];
    graph.time = 0;
    graph.discoveryTime = {};
    graph.finishTime = {};

    graph.nodes[startId].state = 'visiting';
    graph.nodes[startId].pulseTimer = 1.5;
    graph.discoveryTime[startId] = ++graph.time;

    if (traceEnabled) {
      codePanel.classList.add('visible');
      codeStepMsgEl.classList.remove('done');
      renderCodeLines(0, 'Initialize DFS call', 0);
    }

    showPopup(`Starting DFS from node ${startId}`, T.accent, 2);
    setStatus(`DFS from ${startId}`, `Stack: [${startId}]`);
    panel.querySelector('#dfs-stack-display').textContent = `Stack: [${startId}]`;
    panel.querySelector('#dfs-path-display').textContent = `Visited: []`;

    await sleep(1200 / SPEED_MULTIPLIERS[speedIdx]);
    if (destroyed) { dfsActive = false; return; }

    while (graph.dfsStack.length > 0 && !destroyed) {
      if (traceEnabled) renderCodeLines(1, 'Check if visited. Add to visited set', 20);
      const current = graph.dfsStack[graph.dfsStack.length - 1];
      graph.dfsCurrent = current;
      graph.nodes[current].state = 'visiting';
      graph.nodes[current].pulseTimer = 1;

      // Find unvisited neighbors
      const neighbors = [];
      graph.edges.forEach(e => {
        if (e.from === current && !graph.dfsVisited.has(e.to)) {
          neighbors.push(e.to);
        }
        if (!graph.directed && e.to === current && !graph.dfsVisited.has(e.from)) {
          neighbors.push(e.from);
        }
      });

      if (neighbors.length > 0) {
        const next = neighbors[0];
        graph.dfsVisited.add(next);
        graph.discoveryTime[next] = ++graph.time;
        graph.dfsStack.push(next);
        graph.nodes[next].state = 'visiting';
        graph.nodes[next].pulseTimer = 1;

        // Classify edge
        const edgeType = classifyEdge(current, next);
        graph.edgeTypes.set(`${current}-${next}`, edgeType);

        const stackStr = '[' + graph.dfsStack.join(', ') + ']';
        const pathStr = '[' + graph.dfsPath.join(', ') + ']';
        setStatus(`Visiting node ${next}`, `Stack: ${stackStr}`);
        panel.querySelector('#dfs-stack-display').textContent = `Stack: ${stackStr}`;
        panel.querySelector('#dfs-path-display').textContent = `Visited: ${pathStr}`;

        if (traceEnabled) renderCodeLines(4, `Check neighbor ${next}`, 60);

        showPopup(`Exploring ${next} via ${edgeType} edge`, getEdgeColor(edgeType), 1.5);
        await sleep(900 / SPEED_MULTIPLIERS[speedIdx]);
      } else {
        // Backtrack
        const popped = graph.dfsStack.pop();
        graph.finishTime[popped] = ++graph.time;
        graph.nodes[popped].state = 'visited';
        graph.nodes[popped].finTime = graph.finishTime[popped];
        graph.dfsPath.push(popped);

        const stackStr = '[' + graph.dfsStack.join(', ') + ']';
        const pathStr = '[' + graph.dfsPath.join(', ') + ']';
        setStatus(`Backtrack from ${popped}`, `Stack: ${stackStr}`);
        panel.querySelector('#dfs-stack-display').textContent = `Stack: ${stackStr}`;
        panel.querySelector('#dfs-path-display').textContent = `Visited: ${pathStr}`;

        if (traceEnabled) renderCodeLines(5, `Backtrack from ${popped}`, 80);

        showPopup(`Finished node ${popped} (time: ${graph.finishTime[popped]})`, T.accent2, 1);
        await sleep(700 / SPEED_MULTIPLIERS[speedIdx]);
      }
      if (destroyed) { dfsActive = false; return; }
    }

    dfsActive = false;
    graph.dfsRunning = false;
    graph.dfsCurrent = null;
    if (!destroyed) {
      if (traceEnabled) {
        renderCodeLines(-1, '✓ DFS Complete', 100);
        codeStepMsgEl.classList.add('done');
      }
      const pathStr = graph.dfsPath.join(' → ');
      showPopup(`DFS Complete! Path: ${pathStr}`, T.success, 4);
      setStatus('DFS Complete', `Visited ${graph.dfsPath.length} nodes`);
      panel.querySelector('#dfs-stack-display').textContent = '';
      panel.querySelector('#dfs-path-display').textContent = `Final: [${graph.dfsPath.join(', ')}]`;
    }
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function getAdjacencyList() {
    const adj = {};
    graph.nodes.forEach(n => { adj[n.id] = []; });
    graph.edges.forEach(e => {
      adj[e.from].push(e.to);
      if (!graph.directed) adj[e.to].push(e.from);
    });
    let result = 'Adjacency List:\n\n';
    Object.entries(adj).sort((a,b) => a[0]-b[0]).forEach(([k, v]) => {
      result += `Node ${k}: [${v.sort((a,b) => a-b).join(', ')}]\n`;
    });
    return result;
  }

  function getAdjacencyMatrix() {
    const n = graph.nodes.length;
    const matrix = Array(n).fill(null).map(() => Array(n).fill(0));
    graph.edges.forEach(e => {
      matrix[e.from][e.to] = 1;
      if (!graph.directed) matrix[e.to][e.from] = 1;
    });

    let result = 'Adjacency Matrix:\n\n   ';
    for (let i = 0; i < n; i++) result += ` ${i} `;
    result += '\n';
    for (let i = 0; i < n; i++) {
      result += ` ${i} `;
      for (let j = 0; j < n; j++) {
        result += ` ${matrix[i][j]} `;
      }
      result += '\n';
    }
    return result;
  }

  function showExportPopup(msg) {
    const exportPopup = canvasWrap.querySelector('#dfs-export-popup');
    canvasWrap.querySelector('#dfs-export-msg').textContent = msg;
    exportPopup.style.display = 'block';
    exportPopup.style.borderColor = 'var(--accent)';
    setTimeout(() => { exportPopup.style.display = 'none'; }, 8000);
  }

  // Event handlers - wrap in error checking
  const btnCreate = panel.querySelector('#dfs-btn-create');
  const btnReset = panel.querySelector('#dfs-btn-reset');
  const btnClear = panel.querySelector('#dfs-btn-clear');
  const btnStartDFS = panel.querySelector('#dfs-btn-start-dfs');
  const btnAdjList = panel.querySelector('#dfs-btn-adj-list');
  const btnAdjMatrix = panel.querySelector('#dfs-btn-adj-matrix');

  if (btnCreate) btnCreate.addEventListener('click', createGraph);
  if (btnReset) btnReset.addEventListener('click', resetGraph);
  if (btnClear) btnClear.addEventListener('click', clearGraph);
  if (btnStartDFS) btnStartDFS.addEventListener('click', startDFS);
  if (btnAdjList) btnAdjList.addEventListener('click', () => showExportPopup(getAdjacencyList()));
  if (btnAdjMatrix) btnAdjMatrix.addEventListener('click', () => showExportPopup(getAdjacencyMatrix()));

  panel.querySelectorAll('.tree-speed-btn[data-speed]').forEach(btn => {
    btn.addEventListener('click', () => {
      speedIdx = parseInt(btn.dataset.speed, 10);
      panel.querySelectorAll('.tree-speed-btn[data-speed]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  panel.querySelectorAll('.tree-speed-btn[data-dir]').forEach(btn => {
    btn.addEventListener('click', () => {
      graph.directed = btn.dataset.dir === 'directed';
      panel.querySelectorAll('.tree-speed-btn[data-dir]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showPopup(graph.directed ? 'Directed edges' : 'Undirected edges', getThemeColor('--info', '#5aa0ff', '#82a9e8'), 2);
    });
  });

  panel.querySelectorAll('.tree-speed-btn[data-drag]').forEach(btn => {
    btn.addEventListener('click', () => {
      graph.dragMode = btn.dataset.drag;
      panel.querySelectorAll('.tree-speed-btn[data-drag]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showPopup(graph.dragMode === 'edges' ? 'Drag moves connected edges' : 'Drag moves node only', getThemeColor('--info', '#5aa0ff', '#82a9e8'), 2);
    });
  });

  function getNodeAt(x, y) {
    const wx = (x - cam.offsetX) / cam.zoom + cam.x;
    const wy = (y - cam.offsetY) / cam.zoom + cam.y;
    for (const node of graph.nodes) {
      const dx = node.curX - wx;
      const dy = node.curY - wy;
      if (Math.sqrt(dx*dx + dy*dy) < NODE_R + 5) return node;
    }
    return null;
  }

  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 1 || e.button === 2) { isPanning = true; dragStartX = e.clientX; dragStartY = e.clientY; }
    if (e.button === 0) {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const node = getNodeAt(mx, my);
      if (node) {
        if (dfsActive || graph.dfsRunning) {
          return; // DFS is running or pending — ignore canvas clicks
        }
        if (graph.pendingEdgeStart !== null) {
          if (graph.pendingEdgeStart !== node.id) {
            addEdge(graph.pendingEdgeStart, node.id);
            graph.pendingEdgeStart = null;
            graph.nodes.forEach(n => n.state = n.state === 'queued' ? 'default' : n.state);
          }
        } else {
          graph.pendingEdgeStart = node.id;
          node.state = 'queued';
          node.pulseTimer = 2;
          showPopup(`Selected node ${node.id} as source`, getThemeColor('--accent4', '#ff913c', '#f2c078'), 2);
          setStatus('Edge Mode', 'Click target node to add edge');
        }
        draggedNode = node;
        draggedNodeOffset.x = mx;
        draggedNodeOffset.y = my;
      } else {
        graph.pendingEdgeStart = null;
        graph.nodes.forEach(n => { if (n.state === 'queued') n.state = 'default'; });
      }
      const now = Date.now();
      if (now - lastClickTime < 320) resetCamera();
      lastClickTime = now;
    }
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const wx = (mx - cam.offsetX) / cam.zoom + cam.x;
    const wy = (my - cam.offsetY) / cam.zoom + cam.y;
    const f = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    cam.zoom = Math.max(0.08, Math.min(6, cam.zoom * f));
    cam.offsetX = mx - (wx - cam.x) * cam.zoom;
    cam.offsetY = my - (wy - cam.y) * cam.zoom;
  }, { passive: false });

  const onMouseMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;

    if (isPanning) {
      cam.offsetX += e.clientX - dragStartX;
      cam.offsetY += e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    }
    if (draggedNode) {
      const wx = (mx - cam.offsetX) / cam.zoom + cam.x;
      const wy = (my - cam.offsetY) / cam.zoom + cam.y;
      if (graph.dragMode === 'edges') {
        draggedNode.x = wx;
        draggedNode.y = wy;
        draggedNode.curX = wx;
        draggedNode.curY = wy;
      } else {
        draggedNode.x = wx;
        draggedNode.y = wy;
        draggedNode.curX = wx;
        draggedNode.curY = wy;
      }
    }
  };
  const onMouseUp = () => { isPanning = false; draggedNode = null; };
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);

  // Touch: one-finger pan, pinch zoom, double-tap reset. Taps stay unprevented
  // so mobile browsers still synthesise the clicks used to select nodes.
  const detachTouch = attachTouchGestures(canvas, cam, {
    minZoom: 0.08,
    maxZoom: 6,
    reset: resetCamera,
  });

  // Render loop
  let lastTime = performance.now();
  let rafId = null;

  function loop(now) {
    if (destroyed) return;
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    tickPopup(dt);
    updateLiveStats();

    const W = canvas.clientWidth, H = canvas.clientHeight;
    const T = getT();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = T.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(cam.offsetX, cam.offsetY);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // Draw edges
    graph.edges.forEach(edge => {
      const fromNode = graph.nodes[edge.from];
      const toNode = graph.nodes[edge.to];
      if (!fromNode || !toNode) return;

      const alpha = Math.min(fromNode.alpha, toNode.alpha);
      const edgeType = graph.edgeTypes.get(`${edge.from}-${edge.to}`) || 'tree';
      const edgeColor = getEdgeColor(edgeType);

      ctx.beginPath();
      ctx.moveTo(fromNode.curX, fromNode.curY);
      ctx.lineTo(toNode.curX, toNode.curY);
      ctx.strokeStyle = colA(edgeColor, alpha * 0.8);
      ctx.lineWidth = 2;
      ctx.stroke();

      if (graph.directed) {
        const angle = Math.atan2(toNode.curY - fromNode.curY, toNode.curX - fromNode.curX);
        const ax = toNode.curX - NODE_R * Math.cos(angle);
        const ay = toNode.curY - NODE_R * Math.sin(angle);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - 10 * Math.cos(angle - Math.PI / 6), ay - 10 * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(ax - 10 * Math.cos(angle + Math.PI / 6), ay - 10 * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fillStyle = colA(edgeColor, alpha);
        ctx.fill();
      }
    });

    // Draw nodes
    graph.nodes.forEach(node => {
      if (node.alpha < 1) node.alpha = Math.min(1, node.alpha + dt * 2);
      if (node.pulseTimer > 0) node.pulseTimer -= dt;

      const cx = node.curX, cy = node.curY, a = node.alpha;

      if ((node.state === 'queued' || node.state === 'visiting') && node.pulseTimer > 0) {
        const p = Math.sin(node.pulseTimer * 8) * 0.5 + 0.5;
        ctx.beginPath(); ctx.arc(cx, cy, NODE_R + 10 * p, 0, Math.PI * 2);
        ctx.fillStyle = colA(getThemeColor('--accent4', '#ffe628', '#f2c078'), p * 0.4 * a);
        ctx.fill();
      }

      ctx.beginPath(); ctx.arc(cx + 2, cy + 3, NODE_R, 0, Math.PI * 2);
      ctx.fillStyle = colA(T.nodeShadow || 'rgba(0,0,0,0.4)', a * 0.4);
      ctx.fill();

      let nodeColor = node.color;
      if (node.state === 'visited') nodeColor = getThemeColor('--accent3', '#48d782', '#6fcf97');
      else if (node.state === 'visiting') nodeColor = getThemeColor('--accent', '#ff913c', '#a78bfa');
      else if (node.state === 'queued') nodeColor = getThemeColor('--accent4', '#ffc832', '#f2c078');

      ctx.beginPath(); ctx.arc(cx, cy, NODE_R, 0, Math.PI * 2);
      ctx.fillStyle = colA(nodeColor, a);
      ctx.fill();

      if (node.id === graph.pendingEdgeStart) {
        ctx.beginPath(); ctx.arc(cx, cy, NODE_R + 5, 0, Math.PI * 2);
        ctx.strokeStyle = colA(getThemeColor('--accent', '#ff913c', '#a78bfa'), a);
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.font = '700 14px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = colA(getThemeColor('--accent-ink', '#ffffff', '#18181f'), a);
      ctx.fillText(node.label, cx, cy + 1);

      // Show discovery/finish times if DFS completed
      if (node.discTime !== null && node.finTime !== null) {
        ctx.font = '600 9px JetBrains Mono';
        ctx.fillStyle = colA(T.textDim || '#9ca3af', a * 0.8);
        ctx.fillText(`d:${node.discTime},f:${node.finTime}`, cx, cy + NODE_R + 12);
      }
    });

    ctx.restore();
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  function destroy() {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    detachTouch();
    container.innerHTML = '';
  }

  return { graph, destroy, resetCamera };
}
