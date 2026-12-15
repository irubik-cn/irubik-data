// 验证常用公式的「阶」和「是否只动顶层」
// 运行：node cube/verify-formulas.mjs
// 对应文章：https://www.irubik.cn/cube/formula-verification.html
import { solved, apply, isSolved, order } from './cube-sim.mjs';

const base = solved();
const clone = (st) => st.map((s) => ({ color: s.color, pos: [...s.pos], normal: [...s.normal] }));

// 变动的贴纸里，原始位置和新位置都在顶层（y === 1）的比例
function topLayerRatio(alg) {
  const st = apply(clone(base), alg);
  let total = 0, inTop = 0;
  for (let i = 0; i < base.length; i++) {
    const b = base[i], s = st[i];
    const moved = b.pos.join() !== s.pos.join() || b.normal.join() !== s.normal.join();
    if (!moved) continue;
    total++;
    if (b.pos[1] === 1 && s.pos[1] === 1) inTop++;
  }
  return { total, ratio: total ? +(inTop / total).toFixed(2) : 0 };
}

const formulas = [
  ['底角右插', "R U R'"],
  ['底角前插', "F' U' F"],
  ['中层右插', "U R U' R' U' F' U F"],
  ['中层左插', "U' L' U L U F U' F'"],
  ['顶面十字', "F R U R' U' F'"],
  ['小鱼（顺）', "R U R' U R U2 R'"],
  ['小鱼（逆）', "R U2 R' U' R U' R'"],
  ['T perm', "R U R' U' R' F R2 U' R' U' R U R' F'"],
  ['Aa 换角', "R' F R' B2 R F' R' B2 R2"],
  ['Ua 换棱', "M2 U M U2 M' U M2"]
];

let bad = 0;
const rows = [];
for (const [name, alg] of formulas) {
  try {
    const n = order(alg);
    const { total, ratio } = topLayerRatio(alg);
    rows.push({ name, alg, order: n, total, ratio });
    console.log(name.padEnd(8), 'order =', String(n).padStart(2), ' 顶层占比 =', ratio, ' 变动贴纸 =', total);
  } catch (e) {
    bad++;
    console.log(name.padEnd(8), '解析失败：', e.message);
  }
}

// 自检：几条已知数值
const expect = { '底角右插': 4, '中层右插': 15, '顶面十字': 6, 'T perm': 2, 'Aa 换角': 3, 'Ua 换棱': 3 };
for (const [name, n] of Object.entries(expect)) {
  const r = rows.find((x) => x.name === name);
  if (!r || r.order !== n) { bad++; console.log('✗ 预期不符：', name, '期望', n, '实际', r && r.order); }
}
process.exit(bad ? 1 : 0);
