// 3×3 魔方模拟器：用 3D 坐标旋转实现标准转动，可读面、可验证公式
// 来源：https://www.irubik.cn/cube/formula-verification.html
// 坐标：x 右、y 上、z 前；每个贴纸 = {color, pos:[x,y,z], normal:[nx,ny,nz]}

const FACES = {
  U: { normal: [0, 1, 0], color: 'Y' },
  D: { normal: [0, -1, 0], color: 'W' },
  F: { normal: [0, 0, 1], color: 'G' },
  B: { normal: [0, 0, -1], color: 'B' },
  R: { normal: [1, 0, 0], color: 'R' },
  L: { normal: [-1, 0, 0], color: 'O' }
};
const COLOR_NAME = { W: '白', Y: '黄', G: '绿', B: '蓝', R: '红', O: '橙' };

function rotAxis(v, axis, dir) {
  // 绕轴旋转 90°：dir=1 顺时针（从该面外侧看）
  const [x, y, z] = v;
  if (axis === 'y') return dir > 0 ? [z, y, -x] : [-z, y, x];
  if (axis === 'x') return dir > 0 ? [x, -z, y] : [x, z, -y];
  if (axis === 'z') return dir > 0 ? [-y, x, z] : [y, -x, z];
  throw new Error('bad axis ' + axis);
}

// 生成一个复原态：6 面 × 3×3 贴纸
function solved() {
  const stickers = [];
  for (const [face, def] of Object.entries(FACES)) {
    const [nx, ny, nz] = def.normal;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        let pos;
        // 每个面的行列 → 3D 坐标，保证从面外侧看：r 向下、c 向右
        if (face === 'U') pos = [c - 1, 1, r - 1];
        else if (face === 'D') pos = [c - 1, -1, 1 - r];
        else if (face === 'F') pos = [c - 1, 1 - r, 1];
        else if (face === 'B') pos = [1 - c, 1 - r, -1];
        else if (face === 'R') pos = [1, 1 - r, 1 - c];
        else pos = [-1, 1 - r, c - 1];
        stickers.push({ color: def.color, pos, normal: [nx, ny, nz] });
      }
    }
  }
  return stickers;
}

const AXIS = { U: 'y', D: 'y', R: 'x', L: 'x', F: 'z', B: 'z', M: 'x', E: 'y', S: 'z' };
const LAYER = { U: 1, D: -1, R: 1, L: -1, F: 1, B: -1, M: 0, E: 0, S: 0 };
const INDEX = { U: 1, D: 1, R: 0, L: 0, F: 2, B: 2, M: 0, E: 1, S: 2 };
// 切片方向与哪一面相同：M 同 L，E 同 D，S 同 F
const DIR_REF = { M: 'L', E: 'D', S: 'F' };
function effectiveDir(face, amount) {
  const base = amount === -1 ? -1 : 1;
  if (!DIR_REF[face]) return base;
  // 参照面（L/D/F）的顺时针在数值上与基准一致；切片跟随参照面
  return base;
}

// 单步转：face ∈ U D L R F B，amount: 1 / -1 / 2
function turn(stickers, face, amount) {
  const axis = AXIS[face];
  const idx = INDEX[face];
  const layer = LAYER[face];
  // 顺时针（从该面外侧看）：法线沿 +轴 时旋转方向为 -1，沿 -轴 时为 +1
  const ref = DIR_REF[face] || face;
  const sign = LAYER[ref] > 0 ? -1 : 1;
  const quarter = sign * (amount === -1 ? -1 : 1);
  const times = amount === 2 ? 2 : 1;
  for (let t = 0; t < times; t++) {
    for (const s of stickers) {
      if (s.pos[idx] !== layer) continue;
      s.pos = rotAxis(s.pos, axis, quarter);
      s.normal = rotAxis(s.normal, axis, quarter);
    }
  }
  return stickers;
}

// 解析公式：R U R' U2 M ...
function parseAlg(text) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const out = [];
  for (const t of tokens) {
    const m = /^([URFDLBMESurfdlb])(2|'|2'|')?$/.exec(t);
    if (!m) throw new Error('无法解析: ' + t);
    const face = m[1].toUpperCase();
    let amount = 1;
    if (m[2] === "'") amount = -1;
    else if (m[2] === '2' || m[2] === "2'") amount = 2;
    out.push([face, amount]);
  }
  return out;
}

function apply(stickers, alg) {
  for (const [face, amount] of parseAlg(alg)) turn(stickers, face, amount);
  return stickers;
}

// 读面：返回 6 个面各 9 个颜色
function readFaces(stickers) {
  const out = {};
  for (const face of Object.keys(FACES)) {
    const cells = Array(9).fill('?');
    const n = FACES[face].normal;
    for (const s of stickers) {
      if (s.normal.join() !== n.join()) continue;
      const [x, y, z] = s.pos;
      let r, c;
      if (face === 'U') { r = z + 1; c = x + 1; }
      else if (face === 'D') { r = 1 - z; c = x + 1; }
      else if (face === 'F') { r = 1 - y; c = x + 1; }
      else if (face === 'B') { r = 1 - y; c = 1 - x; }
      else if (face === 'R') { r = 1 - y; c = 1 - z; }
      else { r = 1 - y; c = z + 1; }
      cells[r * 3 + c] = s.color;
    }
    out[face] = cells;
  }
  return out;
}

function isSolved(stickers) {
  const f = readFaces(stickers);
  return Object.values(f).every(cells => cells.every(c => c === cells[0]));
}

function clone(stickers) {
  return stickers.map(s => ({ color: s.color, pos: [...s.pos], normal: [...s.normal] }));
}

// 公式的阶：连续做多少次回到复原
function order(alg, limit = 30) {
  let st = solved();
  for (let i = 1; i <= limit; i++) {
    apply(st, alg);
    if (isSolved(st)) return i;
  }
  return -1;
}

// 哪些块的朝向/位置变了（统计与复原态的差异贴纸数）
function diffCount(alg) {
  return halfMoved(apply(solved(), alg));
}

// 实际发生位移的贴纸数（比较同一块的位置）
function halfMoved(st) {
  const base = new Map(solved().map(s => [s.color, s]));
  let moved = 0, flipped = 0;
  for (const s of st) {
    const b = base.get(s.color);
    if (b.pos.join() !== s.pos.join()) moved++;
    else if (b.normal.join() !== s.normal.join()) flipped++;
  }
  return { moved, flipped };
}

// 用置换描述：每个面哪些格子变了
function describe(alg) {
  const before = readFaces(solved());
  const after = readFaces(apply(solved(), alg));
  const changes = [];
  for (const face of Object.keys(before)) {
    for (let i = 0; i < 9; i++) {
      if (before[face][i] !== after[face][i]) changes.push(face + (i + 1));
    }
  }
  return changes;
}

export { solved, apply, readFaces, isSolved, order, describe, clone, COLOR_NAME };

// ---------- 自检 ----------
if (process.argv[1] && process.argv[1].endsWith('cube-sim.mjs')) {
  const checks = [];
  // 1. 单步转 4 次复原
  for (const f of ['U', 'D', 'L', 'R', 'F', 'B']) {
    checks.push([`${f} × 4 复原`, order(f) === 4]);
  }
  // 2. 已知事实：U 把前排上边送到左排上边
  {
    const st = apply(solved(), 'U');
    const f = readFaces(st);
    checks.push(['U: F 面上排 → L 面上排', f.L[0] === 'G' && f.F[0] === 'R']);
  }
  // 3. 常用公式的阶
  const algs = {
    "R U R' U'": 'R U R\' U\'',
    "Sune": 'R U R\' U R U2 R\'',
    "T perm": 'R U R\' U\' R\' F R2 U\' R\' U\' R U R\' F\'',
    "Aa perm": 'R\' F R\' B2 R F\' R\' B2 R2',
    "Ua perm": 'M2 U M U2 M\' U M2'
  };
  for (const [name, alg] of Object.entries(algs)) {
    try { checks.push([`${name} 的阶`, order(alg)]); } catch (e) { checks.push([`${name} 解析失败`, e.message]); }
  }
  for (const [name, v] of checks) console.log(name, '=>', v);
}
