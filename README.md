<h1 align="center"><a href="https://oxwwxo.github.io/math-lab/"><img src="docs/readme/cover.png" width="100%" alt="Math Lab · 考研数学可视化实验室"></a></h1>

<p align="center">
  <strong>拖动图上的一个点，看看公式里的哪个量跟着变。</strong><br>
  高等数学 · 线性代数 · 概率论与数理统计<br>
  22 章　｜　120 个交互专题　｜　120 道原创综合题　｜　十年精选真题 120 道
</p>

<p align="center">
  <a href="https://github.com/OXWWXO/math-lab/actions/workflows/test.yml"><img src="https://github.com/OXWWXO/math-lab/actions/workflows/test.yml/badge.svg" alt="MathLab core checks"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License"></a>
</p>

<p align="center">
  <a href="https://oxwwxo.github.io/math-lab/"><strong>在线打开 Math Lab ↗</strong></a>　·　
  <a href="https://github.com/OXWWXO/math-lab/raw/refs/heads/main/MathLab.html"><strong>下载单文件离线版</strong></a>　·　
  <a href="#实验画廊">实验画廊</a>　·　<a href="#十年真题">十年真题</a>
</p>

<p align="center">
  <sub>配套实验室：<a href="https://github.com/OXWWXO/cs408-lab">CS408 Lab（考研 408）</a> · <a href="https://github.com/OXWWXO/NetLab">NetLab（计网实验）</a> · <a href="https://github.com/OXWWXO/cs408-rag">CS408 RAG（真题助教）</a> · <a href="https://oxwwxo.github.io/">全部项目 ↗</a></sub>
</p>

[![Math Lab 导数实验，拖动抛物线上的点 B，比较割线斜率 2.5 与切线斜率 1](docs/readme/derivative.png)](https://oxwwxo.github.io/math-lab/#lab-9)

## 拖动图形后，用随堂题检验理解

![Math Lab 的 15 秒操作演示](docs/demo.gif)

答题后打开「复习本」，可按到期、错题或收藏筛选，查看每节答对次数。答错立即重练，到期后答对按 1、3、7、14、30 天安排下一轮。导出 JSON 可迁移复习本和完成进度，同一条复习记录保留更新时间较晚的一份。数据仅保存在浏览器。

按章节加载进阶练习。按入口直接引用的未压缩脚本统计，由 2162 KiB 降至 1329 KiB，不计动态章节与后台预缓存。首次联网需等缓存安装完成。每个站点仅清理自己的旧版本。修改题库后执行 `node build.js` 生成目录、章节和单文件版。浏览器回归测试位于 `tests/browser.py`。

### 实现与演进

```mermaid
flowchart LR
专题目录 --> 图形与计算 --> 章节练习 --> 随堂小测 --> 复习本
```

[更新日志](CHANGELOG.md) · [版本发布](https://github.com/OXWWXO/math-lab/releases) · [全部作品](https://oxwwxo.github.io/)

**Roadmap**　为薄弱专题增加同类变式题。

## 两点重合，割线就变成切线了吗？

打开 [第 09 节 · 导数的几何意义](https://oxwwxo.github.io/math-lab/#lab-9)，保留默认的 `y = x²` 和 `x₀ = 0.5`。先猜猜图里的橙线会怎样转动，再拖动 B。

1. **从右侧靠近。** 把横向间距 `h` 从 1.5 调到 0.1，割线斜率从 2.5 降到 1.1。
2. **从左侧靠近。** 把 `h` 调到 −0.1，斜率变成 0.9。两边的数都在靠近 1。
3. **让两点重合。** 此时差商是 0/0，没有定义。切线斜率 1 来自两侧的极限。点「演示 h 趋近于 0」可以重看这个过程。

<details>
<summary><strong>自己算一遍 · 为什么斜率恰好是 1 + h？</strong></summary>

两点横坐标相差 h，纵坐标相差 `(0.5 + h)² − 0.5² = h + h²`。当 h ≠ 0 时，用纵坐标之差除以横坐标之差，得到 `(h + h²) / h = 1 + h`。最后让 h 趋近于 0，得到 1。

再把函数切换到 `x³`，切点位置保持不变。用同样的方法算一遍，看看极限是不是 0.75。

</details>

## 实验画廊

点图进入对应专题。先只改一个参数，观察图形和「实时计算」里的数字，再用「公式与条件」核对自己的判断。

| [定积分 · 哪一块面积漏算了？](https://oxwwxo.github.io/math-lab/#lab-25) | [多元微分 · 原点是山顶还是谷底？](https://oxwwxo.github.io/math-lab/#lab-39) |
| --- | --- |
| [![用左端点矩形逼近抛物线下方的面积](docs/readme/riemann.png)](https://oxwwxo.github.io/math-lab/#lab-25) | [![双曲抛物面的蓝色网格与沿 x 轴的橙色截线](docs/readme/saddle.png)](https://oxwwxo.github.io/math-lab/#lab-39) |
| 把矩形数从 **6 调到 60**。在 [0, 2] 上，x² 单调递增，左端点矩形总比曲线低。看左端点和从下方逼近 8/3。 | 对 **z = x² + ay²**，把 a 从 −1 调到 0，再调到 1。原点依次是鞍点、非严格极小点、严格极小点。 |
| **[线性代数 · 面积怎么会是负数？](https://oxwwxo.github.io/math-lab/#lab-68)** | **[正态分布 · 曲线变矮，概率也变小吗？](https://oxwwxo.github.io/math-lab/#lab-99)** |
| [![向量 u 和 v 张成面积为 5 的平行四边形](docs/readme/determinant.png)](https://oxwwxo.github.io/math-lab/#lab-68) | [![正态密度曲线与均值两侧一个标准差内的阴影](docs/readme/normal.png)](https://oxwwxo.github.io/math-lab/#lab-99) |
| 把 **u = (2, 1)** 和 **v = (−1, 2)** 的坐标互换。行列式由 5 变成 −5，平行四边形面积仍是 5。符号记录了方向。 | 把标准差 **σ 从 1 调到 2**。峰值降低，阴影区间也变宽了。均值左右各一个标准差内的概率仍约为 68.27%。 |

## 检出率有 90%，为什么报警后只有一半是次品？

[![贝叶斯实验把 1000 件产品分成检出、误报、漏检和正常通过四类](docs/readme/bayes.png)](https://oxwwxo.github.io/math-lab/#lab-91)

打开 [全概率与贝叶斯公式](https://oxwwxo.github.io/math-lab/#lab-91)，点图下的「只看报警」。每个点代表一件产品，留下的蓝点和橙点就是这道题的分母。

| 先按产品质量分组 | 这一组有多少件 | 其中多少件报警 |
| --- | ---: | ---: |
| 次品，检出率 90% | 1,000 × 10% = 100 | 100 × 90% = **90** |
| 合格品，误报率 10% | 1,000 − 100 = 900 | 900 × 10% = **90** |

在 100 件次品里，有 90 件报警，检出率是 **90%**。换成在 180 件报警产品里找次品，就得到 **90 ÷ (90 + 90) = 50%**。

**再试一次。** 保持次品率和检出率不动，只把误报率从 10% 降到 1%。橙点剩 9 个，蓝点仍有 90 个。此时报警后是次品的概率升到 90/99，约为 **90.91%**。

## 按自己的卷型复习

打开「考点目录」，选择数学一、数学二或数学三，再按学科、章节或关键词查找。点击下面的考点也可以直接进入实验。

| 学科 | 章节 / 专题 | 推荐从这里开始 |
| --- | ---: | --- |
| 高等数学 | 8 / 67 | [泰勒公式](https://oxwwxo.github.io/math-lab/#lab-16) · [二重积分换序](https://oxwwxo.github.io/math-lab/#lab-42) · [傅里叶级数](https://oxwwxo.github.io/math-lab/#lab-55) · [微分方程与共振](https://oxwwxo.github.io/math-lab/#lab-64) |
| 线性代数 | 6 / 20 | [矩阵乘法](https://oxwwxo.github.io/math-lab/#lab-71) · [施密特正交化](https://oxwwxo.github.io/math-lab/#lab-80) · [方程组的解](https://oxwwxo.github.io/math-lab/#lab-81) · [特征向量](https://oxwwxo.github.io/math-lab/#lab-83) |
| 概率论与数理统计 | 8 / 33 | [二项分布](https://oxwwxo.github.io/math-lab/#lab-93) · [协方差](https://oxwwxo.github.io/math-lab/#lab-108) · [中心极限定理](https://oxwwxo.github.io/math-lab/#lab-110) · [置信区间](https://oxwwxo.github.io/math-lab/#lab-116) |

- **初学一个概念**　从图形开始，依次看「直观理解」「公式与条件」「例题拆解」。做完随堂小测再看反馈，答对记录保存在当前浏览器。
- **练一道综合题**　每个专题都有一道原创练习。点「模拟题精讲」，卡住时先看提示，再逐行展开推导。手机上可以左右滑动长公式。
- **课堂演示**　点右上角全屏，先让同学预测结果，再用方向键微调选中的滑块。按 Esc 退出全屏，复制地址栏链接即可分享当前专题。

## 十年真题

**2017–2026 年，数学一、二、三共 30 套试卷，每卷精选 4 题。** 120 道精选真题与 120 道原创综合题分开编排。点「十年真题」可以按年份、卷型筛选，或直接搜索考点。专题页会区分本节真题、同章练习和同学科拓展。

### 从一条切线到一道综合题

回到 [导数的几何意义](https://oxwwxo.github.io/math-lab/#lab-9)，在页面下方找到 **2023 年数学二第 17 题**，点「站内精讲」。这次给的是切线的几何条件，要反过来求曲线方程。

[![2023 年数学二第 17 题，展开解题切入点和七步解析中的前两步](docs/readme/math2-2023-q17.png)](https://oxwwxo.github.io/math-lab/#lab-9)

先停在第 2 步。已经求出了曲线，接下来怎样把两个截距写成切点横坐标的函数？在纸上列出三角形的面积，再点「查看第 3 步」核对。整题共 7 步，也可点「全部展开」。

站内提供题意转述、切入点、独立编写的分步解法和答案。部分选择题改写为求解或判断。点带 ↗ 的题号可在[轲说题库](https://keesay.cn/math/paper/math1-2026)核对原卷题型与选项。试题权利归原权利人所有，本站未收录整卷或官方评分标准。

## 在线与离线

| 使用场景 | 打开方式 |
| --- | --- |
| 手机或电脑在线学习 | [打开网页版](https://oxwwxo.github.io/math-lab/)，把带有 `#lab-68` 等编号的地址收藏起来，下次直接回到该专题。 |
| 自习室断网、课堂投屏 | [下载 MathLab.html](https://github.com/OXWWXO/math-lab/raw/refs/heads/main/MathLab.html)，用支持 MathML 的现代浏览器打开。图形、讲义、公式、练习和解析都在这一个文件里，核对外部原题时才需要联网。 |
| 从源码运行 | 下载仓库并解压，保留同目录的脚本和样式文件，双击 `index.html`。无需安装依赖。 |

<details>
<summary><strong>复习范围与图形精度</strong></summary>

专题按主要考点归类，部分内容跨卷型，合并讲解的知识点可用关键词搜索。复习范围主要参考[近年大纲汇总](https://jingweimath.com/syllabus.html)、[数学一公开版](https://www.scribd.com/document/1104512048/2027考研数学一大纲-pdf)、[数学二公开版](https://www.scribd.com/document/1104511871/2027考研数学二大纲-pdf)与[数学三公开版](https://www.juyingonline.com/upload/202409/11/202409111511152495.pdf)。这些链接仅供核对，不参与运行。

- 部分平面函数图横纵坐标比例不同，斜率请按坐标和计算结果读取。三维图是线框投影，部分图会自动调整显示比例。
- 图像按有限范围采样，图中的点和矩形只展示有限项。看见接近某值不能代替极限证明。数值结果通常保留至多四位小数。
- 贝叶斯示例按 1000 件和整数件数构造，条件事件概率为零时不定义后验。正态尾部用数值积分近似，统计量临界值有取整。散点使用固定伪随机样本。

</details>

<details>
<summary><strong>开发、构建与验证</strong></summary>

- core.js 提供导数、行列式和贝叶斯模型，lessons.js 保存课程、参数和各图计算方法，graphs.js 产生 SVG，ui.js 绑定目录、动画、反馈和答题状态。
- formulas.txt 每行一个 TeX 表达式，顺序与专题一致。formulas.js 是由 KaTeX 0.16.22 预生成的 MathML，使用时无需联网加载数学库。
- author/ 中的讲义、真题索引和解题稿由 build-lessons.js 校验并生成 advanced.js。修改它们时，先运行 `npm install --no-save katex@0.16.22`，再运行 `node build-lessons.js`。
- 修改源码后执行 `node build.js` 重建 MathLab.html。如果改了 formulas.txt，安装上述 KaTeX 依赖后执行 `node build.js --formulas`。
- 用 Node 18 或更高版本执行 `node --test tests/core.test.js`。在项目目录启动本地静态服务，访问 tests/smoke.html 检查源码版，访问 tests/smoke.html#bundle 检查单文件版。浏览器测试会在两个视口切换 120 节，逐一展开模拟题与 120 道真题的解析，完成后显示 PASS。

</details>

---

也在准备 408？去 [CS408 Lab](https://github.com/OXWWXO/cs408-lab) 逐拍推演指令流水线，或亲手重放一次 TCP 快重传。

