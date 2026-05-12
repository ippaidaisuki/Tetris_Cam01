/**
 * tetris.js — メインゲームロジック
 * IMAGE_CONFIG は config.js で定義済みであることを前提とします。
 */

// ===========================
// 定数
// ===========================
const COLS = 10;
const ROWS = 20;
const SZ = 20; // 1セルのピクセルサイズ

const PIECE_COLORS = {
  I: "#00bcd4",
  O: "#fdd835",
  T: "#ab47bc",
  S: "#66bb6a",
  Z: "#ef5350",
  J: "#1565c0",
  L: "#ff7043",
};

const PIECES = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

const PIECE_NAMES = Object.keys(PIECES);

// ===========================
// DOM 要素
// ===========================
const canvas   = document.getElementById("board");
const ctx      = canvas.getContext("2d");
const nextCanvas = document.getElementById("next");
const nctx     = nextCanvas.getContext("2d");
const overlay  = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMsg   = document.getElementById("overlay-msg");
const scoreEl  = document.getElementById("score");
const levelEl  = document.getElementById("level");
const linesEl  = document.getElementById("lines");
const startBtn = document.getElementById("start-btn");
const bgLayer  = document.getElementById("bg-layer");

// ===========================
// 画像ロード
// ===========================
const imgs = {};

function loadImages() {
  PIECE_NAMES.forEach((name) => {
    const url = IMAGE_CONFIG.pieces[name];
    if (url) {
      const img = new Image();
      img.src = url;
      imgs[name] = img;
    }
  });

  if (IMAGE_CONFIG.background) {
    bgLayer.style.backgroundImage = `url(${IMAGE_CONFIG.background})`;
  }
}

// ===========================
// ゲーム状態
// ===========================
let board, piece, pieceX, pieceY, pieceType, nextType;
let score, level, lines, running;
let rafId, lastTime, acc, dropInterval;

function newBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function randomPiece() {
  return PIECE_NAMES[Math.floor(Math.random() * PIECE_NAMES.length)];
}

// ===========================
// ゲーム開始 / リセット
// ===========================
function startGame() {
  board        = newBoard();
  score        = 0;
  level        = 1;
  lines        = 0;
  running      = true;
  dropInterval = 800;
  acc          = 0;

  nextType = randomPiece();
  overlay.style.display = "none";
  startBtn.textContent = "↺ リスタート";

  spawnPiece();
  lastTime = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
  updateUI();
}

function gameOver() {
  running = false;
  overlayTitle.textContent = "GAME OVER";
  overlayMsg.textContent   = "スコア: " + score.toLocaleString();
  overlay.style.display    = "flex";
}

// ===========================
// ピース操作
// ===========================
function spawnPiece() {
  pieceType = nextType;
  nextType  = randomPiece();
  piece     = PIECES[pieceType].map((r) => [...r]);
  pieceX    = Math.floor((COLS - piece[0].length) / 2);
  pieceY    = 0;
  if (collide()) gameOver();
}

function collide(px = pieceX, py = pieceY, p = piece) {
  for (let r = 0; r < p.length; r++) {
    for (let c = 0; c < p[r].length; c++) {
      if (!p[r][c]) continue;
      const nx = px + c;
      const ny = py + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotate(p) {
  const rows = p.length;
  const cols = p[0].length;
  return Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (_, r) => p[rows - 1 - r][c])
  );
}

function moveLeft()    { if (running && !collide(pieceX - 1, pieceY)) pieceX--; }
function moveRight()   { if (running && !collide(pieceX + 1, pieceY)) pieceX++; }
function moveDown()    { if (running) { if (!collide(pieceX, pieceY + 1)) { pieceY++; } else { place(); } } }
function rotatePiece() { if (running) { const r = rotate(piece); if (!collide(pieceX, pieceY, r)) piece = r; } }
function hardDrop()    { if (running) { while (!collide(pieceX, pieceY + 1)) pieceY++; place(); } }

// ===========================
// ピース固定・ライン消去
// ===========================
function place() {
  piece.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v && pieceY + r >= 0) board[pieceY + r][pieceX + c] = pieceType;
    })
  );

  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every((c) => c)) {
      board.splice(r, 1);
      board.unshift(Array(COLS).fill(null));
      cleared++;
      r++;
    }
  }

  if (cleared) {
    const pts = [0, 100, 300, 500, 800][cleared] * level;
    score += pts;
    lines += cleared;
    level  = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 800 - (level - 1) * 70);
    updateUI();
  }

  spawnPiece();
}

// ===========================
// UI 更新
// ===========================
function updateUI() {
  scoreEl.textContent = score.toLocaleString();
  levelEl.textContent = level;
  linesEl.textContent = lines;
}

// ===========================
// 描画
// ===========================
function drawCell(type, x, y, size, context) {
  const img = imgs[type];
  if (img && img.complete && img.naturalWidth) {
    context.drawImage(img, x, y, size, size);
  } else {
    context.fillStyle = PIECE_COLORS[type];
    context.fillRect(x + 1, y + 1, size - 2, size - 2);
    context.strokeStyle = "rgba(255,255,255,0.22)";
    context.lineWidth = 0.5;
    context.strokeRect(x + 1, y + 1, size - 2, size - 2);
  }
}

function draw() {
  // ボード背景
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(10, 10, 22, 0.88)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // グリッド線
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 0.5;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      ctx.strokeRect(c * SZ, r * SZ, SZ, SZ);
    }
  }

  // 固定ブロック
  board.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell) drawCell(cell, c * SZ, r * SZ, SZ, ctx);
    })
  );

  if (running && piece) {
    // ゴーストピース（落下予測位置）
    let ghostY = pieceY;
    while (!collide(pieceX, ghostY + 1)) ghostY++;
    ctx.globalAlpha = 0.2;
    piece.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v) drawCell(pieceType, (pieceX + c) * SZ, (ghostY + r) * SZ, SZ, ctx);
      })
    );
    ctx.globalAlpha = 1;

    // 現在のピース
    piece.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v) drawCell(pieceType, (pieceX + c) * SZ, (pieceY + r) * SZ, SZ, ctx);
      })
    );
  }

  // NEXT 表示
  nctx.clearRect(0, 0, 80, 80);
  nctx.fillStyle = "rgba(10,10,22,0.6)";
  nctx.fillRect(0, 0, 80, 80);
  if (nextType) {
    const np   = PIECES[nextType];
    const nsz  = 16;
    const ox   = Math.floor((80 - np[0].length * nsz) / 2);
    const oy   = Math.floor((80 - np.length * nsz) / 2);
    np.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v) drawCell(nextType, ox + c * nsz, oy + r * nsz, nsz, nctx);
      })
    );
  }
}

// ===========================
// ゲームループ
// ===========================
function loop(ts) {
  if (!running) return;
  const dt = ts - lastTime;
  lastTime = ts;
  acc += dt;
  if (acc >= dropInterval) {
    acc = 0;
    moveDown();
  }
  draw();
  rafId = requestAnimationFrame(loop);
}

// ===========================
// キーボード入力
// ===========================
document.addEventListener("keydown", (e) => {
  if (!running) return;
  switch (e.key) {
    case "ArrowLeft":  e.preventDefault(); moveLeft();    break;
    case "ArrowRight": e.preventDefault(); moveRight();   break;
    case "ArrowDown":  e.preventDefault(); moveDown();    break;
    case "ArrowUp":    e.preventDefault(); rotatePiece(); break;
    case " ":          e.preventDefault(); hardDrop();    break;
  }
});

// ===========================
// スマホボタン
// ===========================
document.getElementById("btn-left").addEventListener("click",   moveLeft);
document.getElementById("btn-right").addEventListener("click",  moveRight);
document.getElementById("btn-down").addEventListener("click",   hardDrop);
document.getElementById("btn-rotate").addEventListener("click", rotatePiece);

// 左右は長押しで連続移動
let holdTimer;
function setupHold(id, fn) {
  const el = document.getElementById(id);
  el.addEventListener("touchstart", (e) => {
    e.preventDefault();
    fn();
    holdTimer = setInterval(fn, 110);
  }, { passive: false });
  el.addEventListener("touchend", () => clearInterval(holdTimer));
  el.addEventListener("touchcancel", () => clearInterval(holdTimer));
}
setupHold("btn-left", moveLeft);
setupHold("btn-right", moveRight);

// ===========================
// 起動
// ===========================
startBtn.addEventListener("click", startGame);
loadImages();
draw(); // 初期描画
