# irubik.cn 数据与脚本

这个仓库收录 [irubik.cn](https://www.irubik.cn) 上几篇实测文章配套的**数据和脚本**，方便核对、复现和引用。

不包含文章正文。文章在站点上。

## 目录

| 路径 | 内容 | 对应文章 |
|---|---|---|
| `cube/cube-sim.mjs` | 3×3 魔方模拟器（3D 坐标旋转，零依赖） | [公式表程序验证](https://www.irubik.cn/cube/formula-verification.html) |
| `cube/verify-formulas.mjs` | 验证常用公式的「阶」与「是否只动顶层」 | 同上 |
| `cube/formula-orders.csv` | 验证结果表 | 同上 |
| `ai/cpu-only.csv` | i5-12400 无独显跑本地模型的速度/内存 | [无独显跑本地大模型实测](https://www.irubik.cn/ai/benchmark-cpu-only.html) |
| `ai/long-context.csv` | 4k/8k/16k 上下文的速度与内存 | [长上下文实测](https://www.irubik.cn/ai/benchmark-long-context.html) |
| `ai/igpu-vs-cpu-35b.csv` | 同一台机器核显 vs CPU 跑 35B 的对比 | [核显 1.7，CPU 9.5](https://www.irubik.cn/ai/igpu-vs-cpu-35b.html) |

## 运行

只需要 Node.js 18+，不用安装任何依赖：

```bash
node cube/cube-sim.mjs          # 模拟器自检
node cube/verify-formulas.mjs   # 验证公式，输出阶与顶层占比
```

`verify-formulas.mjs` 自带预期值检查，数值不对会以非 0 退出码结束，可以直接接 CI。

## 实测条件

| 项 | 值 |
|---|---|
| CPU | Intel i5-12400（6 核 12 线程，无 AVX-512） |
| 内存 | 32 GB |
| 显卡 | 无独显（核显 Intel UHD 730） |
| 运行方式 | Ollama（版本见文章） |

所有数值都是**单机实测**，不保证可移植到其他硬件。

## 公式验证的结论

| 公式 | 连续做几次回到复原 | 变动贴纸只在顶层 |
|---|---|---|
| 底角右插 `R U R'` | 4 | 否（50%） |
| 底角前插 `F' U' F` | 4 | 否（50%） |
| 中层右插 | 15 | 否（79%） |
| 中层左插 | 15 | 否（79%） |
| 顶面十字 `F R U R' U' F'` | 6 | **是，100%** |
| 小鱼（顺） | 6 | **是，100%** |
| 小鱼（逆） | 6 | **是，100%** |
| T perm | 2 | **是，100%** |
| Aa 换角 | 3 | **是，100%** |
| Ua 换棱 | 3 | **是，100%** |

## 引用

数据可以自由使用，注明来源即可：

> 数据来自 irubik.cn：https://www.irubik.cn

## License

- 代码（`cube/*.mjs`）：MIT
- 数据（`*.csv`）：CC BY 4.0
