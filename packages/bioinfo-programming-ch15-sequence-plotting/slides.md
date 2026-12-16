---
theme: hebmu
title: 第十五讲 Python 与生物序列绘图
info: |
  生物信息学应用语言课程 — 第十五讲
  Python 与生物序列绘图 (Sequence Plotting with Biopython)
  河北医科大学 · 生物信息学专业
layout: cover
coverAuthor: '董立龙'
coverDate: '2026-12-17'
courseName: '生物信息学应用语言'
courseNameEn: 'The Languages in Bioinformatics'
sessionNumber: 15
drawings:
  persist: false
transition: slide-left
mdc: true
presenter: true
aspectRatio: 4/3
canvasWidth: 1024
colorSchema: light
fonts:
  sans: 'PingFang SC'
  mono: 'Fira Code'
themeConfig:
  paginationX: 'r'
  paginationY: 'b'
  paginationPagesDisabled: [1]
  footerMode: 'compact'
  logoUrl: '/hebmu-logo.png'
  coverBackgroundUrl: '/campus-cover.jpeg'
  endBackgroundUrl: '/campus-end.jpeg'
  footerDepartment: '河北医科大学 基础医学院 医药信息学教研室'
  footerAuthor: '董立龙'
  footerEmail: 'lilong.dong@hebmu.edu.cn'
  footerWechat: 'donglilonghugo'
defaults:
  layout: default
htmlAttrs:
  lang: zh-CN
exportFilename: ch15-sequence-plotting
---

# 第十五讲 Python 与生物序列绘图
## Sequence Plotting with Biopython

---
layout: default
---

# 本讲学习目标 Learning Objectives

**Knowledge**
- 复述"对象 = 数据 + 方法"，说明 `Seq` 是课程中首个现成对象（落实 Think Python ch14 引言）
- 说出 FASTA 格式两要素：`>header` 头行 + 序列行；用 `SeqIO` 单行读写

**Ability**
- 用 `re.search` 在蛋白序列中定位 motif（VAIK / HRDLAARN / DFG；8 条直系同源蛋白全部命中）
- 用 logomaker 绘制序列标识图；用 matplotlib 绘制 GC 滑窗曲线与曼哈顿图

**Thinking**
- 序列分析的本质 = **字符串统计**：如何将 "ATCG…" 转化为可绘图的数据（回应第14讲提出的问题）
- 读图规则：曼哈顿图**先看 y（显著性）再看 x（位置）**，同染色体 ≠ 共显著

<!-- notes: 前测（举手调查）：预习跑通 chap08 填空的举手？重看第9讲 GC 函数页的举手？见过 FASTA 文件的举手？开场即回应第14讲问题（字符串如何可视化），前后呼应。-->

---
layout: table-of-contents
contentTitle: '目录 | Contents'
contentItems:
  - 对象入门：Seq 与 SeqIO
  - 碱基组成与 GC 滑窗：复用第9讲函数
  - 序列标识图：用正则定位 motif
  - 曼哈顿图：按染色体坐标排列 p 值
  - 画廊指认、R 对照与总结
---

<!-- notes: 五个模块。主线：前几讲处理的是表格数据，本讲回到序列本身：以字符串为对象。第9讲编写的 GC 函数在本讲复用；第14讲的 −log10p 刻度与悬停(hover)思路在此汇合。数据全部真实：人 EGFR mRNA（NM_005228.5，9,905 nt）+ 8 物种直系同源蛋白（NCBI RefSeq，2026-11-15 抓取，演示目录内定格）。-->

---
layout: section
sectionNumber: 1
sectionTitle: '对象入门：Seq 与 SeqIO'
sectionTitleEn: 'Objects: Seq & SeqIO'
---

---
layout: default
---

# 回顾：第9讲的 GC 函数

```python
def gc_content(seq, digits=1):
    """计算DNA序列的GC含量(%)"""
    seq = seq.upper()
    gc = seq.count("G") + seq.count("C")
    return round(gc / len(seq) * 100, digits)
```

<v-clicks>

- 第9讲编写的函数在本讲**复用**：输入字符串 → 返回 GC 含量百分数
- 回应第14讲提出的问题（先答一半）：字符串可视化的第一步 = **将字符串转化为数值**（统计量）
- 该函数输入类型为 `str`：序列分析的标准工具是**对象** (object)。先介绍**对象** (object)，再复用该函数

</v-clicks>

<!-- notes: 开场即回应第14讲提出的问题（字符串如何进入可视化流程）。gc_content 与第9讲版本一致（含 digits 默认参数），一字未改：可复用函数本身就是教学点。追问一句：GC("ATGGCGTAA")=44.4%，现场心算核对。过渡：字符串是否够用？为何还需要对象？-->

---
layout: default
---

# 对象与方法：Think Python ch14 引言

<div v-click>

> At this point you know how to use functions to organize code and how to use built-in types to organize data. The next step is **object-oriented programming**, which uses programmer-defined types to organize both code and data.

<div class="hebmu-cite">Allen Downey, Think Python 3e, ch14</div>

</div>

<v-clicks>

- 对象 = 数据 + 方法；方法 = 绑定在对象上的函数：`seq.count("G")` ≈ `count(seq, "G")`，写法不同、语义相同
- 点语法 `对象.方法(参数)` 此前已在使用：`df.plot()`、`ax.scatter()`、`fig.write_html()`：均为对象方法
- 本讲不要求**编写**类，先掌握**使用**现成对象：以 Biopython 的 `Seq` 作为入门实例

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-key mt-3">

对象入门的重点不是"定义类"，而是**查看方法**：`dir(对象)` 与 `help()` 是两个基本工具

</div>

<!-- notes: 约10分钟，为 Seq 铺垫"为何使用对象"：前几讲的 DataFrame/Axes/Figure 本已是对象，本讲首次明确这一概念。可用 ThinkPython 仓库 blank/chap14.ipynb 演示引言段。书中 Programmer-defined types 仅点到为止：本课不写类，ch15–16 均使用现成对象。-->

---
layout: default
---

# Seq 对象：兼容 str，并扩展序列方法

```python
from Bio.Seq import Seq

seq = Seq("ATGGCGTAA")
seq.count("G")        # 2：与 str 相同
seq[2:5]              # Seq('GGC')：切片照旧
seq.translate()       # Seq('MA*')：str 没有的方法！
```

<v-clicks>

- `Seq` 兼容 `str`：支持切片、`count`、`len`：第8讲的字符串操作可直接沿用
- **扩展方法**：`translate()`（翻译为蛋白）、`complement()`、`transcribe()`，具有序列语义
- `str(seq)` 可转回字符串；`Seq("...")` 可由字符串构造：**双向转换**
- 第9讲的 `gc_content(seq)` 可直接接受 `Seq`（`count` / `upper` / `len` 均可用）

</v-clicks>

<!-- notes: 现场实测三行。核心点：接口接近 str，额外提供序列方法。translate 的 * 为终止密码子（下页 FASTA 的 CDS 翻译会再次出现）。Biopython 是生信 Python 的事实标准库，一句话定位。追问：gc_content(Seq("ATGGCGTAA")) 返回？（44.4：Seq.upper() 返回 Seq，count/len 照常，函数无需修改。这是"兼容 str"的直接证据。）-->

---
layout: default
---

# SeqIO：FASTA 单行读写

```text
>NM_005228.5 Homo sapiens epidermal growth factor receptor (EGFR), transcript variant 1, mRNA
AGACGTCCGGGCAGCCCCCGGCGCAGCGCGGCCGCAGCAGCCTCCGCCCCCCGCACGGTGTGAGCGCCCG
...
```

<div class="hebmu-cite">NCBI RefSeq, NM_005228.5 (`egfr_mrna.fasta`), 2026-11-15</div>

```python
from Bio import SeqIO

mrna = SeqIO.read('demo_data/egfr_mrna.fasta', 'fasta')
mrna.id
len(mrna.seq)
```

````md magic-move {at:2}
```text

```

```text
'NM_005228.5'
9905
```
````

<div v-click="1">

- FASTA 两要素：`>NM_005228.5 ...` **头行** + 序列行，生信最通用的序列格式（先辨认格式）

</div>

<div v-click="3">

- `SeqIO.read` 读取单条；`SeqIO.parse` 读取多条（返回迭代器；8 条蛋白用后者）

</div>

<!-- notes: 辨认 FASTA 格式：头行以 > 开头，序列行宽不固定。交代数据出处（真实记录、可复核）。追问：record.seq 是什么类型？（Seq：因此可用 translate。）过渡：一条 mRNA 能提供哪些统计？先做碱基计数。-->

---
layout: break
breakMinutes: 10
---

休息后继续：GC 滑窗、序列标识图与曼哈顿图

---
layout: section
sectionNumber: 2
sectionTitle: '碱基组成与 GC 滑窗'
sectionTitleEn: 'Composition & GC Sliding Window'
---

---
layout: default
---

# 碱基组成：计数与比例

```python
comp = {b: mrna.seq.count(b) for b in 'ACGT'}  # dictionary comprehension
comp        # {'A': 2736, 'C': 2451, 'G': 2282, 'T': 2436}
gc = (comp['G'] + comp['C']) / sum(comp.values()) * 100
gc          # 47.78
```

<div v-click="1">

- 字典推导式 + `count()`：数行即可得到 9,905 nt 的组成：A 27.6% / C 24.7% / G 23.0% / T 24.6%

</div>

<div v-click="2" class="hebmu-callout hebmu-callout-check mt-3">

你们还记得列表推导式 (**list comprehension**) 吗？

</div>

<div v-click="3">

- 自检：`sum(comp.values()) == 9905`（与 `len` 一致后再继续）

</div>

<div v-click="4">

- 整体 GC = **47.78%**：全局均值信息有限，需**分段**才有结构意义（下一页）

</div>

<!-- notes: 至此完整给出思考题答案链：字符串→数值（计数）→比例→（作业绘制条形图）。sum==len 的自检是工程习惯，课堂强调一次。这四行是"字符串统计"的最小完整案例。过渡：47.78% 接近一半，看似平稳；全局平均会掩盖局部差异：需要分段。-->

---
layout: default
---

# GC 滑窗：函数复用 + 列表推导式

```python
def gc_window(seq, start, w=100):
    win = seq[start:start + w]        # 切出窗口
    return gc_content(win)            # 第9讲函数复用

starts = range(0, len(mrna.seq) - 100 + 1, 25)
gcs = [gc_window(mrna.seq, s) for s in starts]
len(gcs)
```

```text
393
```

<v-clicks>

- 滑窗 = **切片 + 函数复用**：窗口 w=100、步长 25 → 393 个 GC 值
- 列表推导式可一次生成整条曲线的数据（复用第9讲知识点）
- 窗口大小是**参数**：过小引入噪声，过大抹平细节，w=100 为折中取值

</v-clicks>

<!-- notes: pandas 的 rolling（滚动窗口）是同一思想的现成封装，一句话带过；此处手写以便看清机制。实测极值：min 23.00 @ 8076、max 85.00 @ 26，下一页看图。窗口权衡口头举例：w=10 逐点抖动、w=1000 曲线近似直线。-->

---
layout: default
---

# GC 曲线：转录本上的局部分布

<div class="hebmu-columns">

<div>

```python
fig, ax = plt.subplots(figsize=(9, 4))
ax.plot(starts, gcs, lw=1)
ax.axvspan(0, 261, color='grey', alpha=0.15)         # 5'UTR
ax.axvspan(261, 3894, color='#c44e52', alpha=0.10)   # CDS
ax.axvspan(3894, 9905, color='#4c72b0', alpha=0.10)  # 3'UTR
ax.set_xlabel('position (nt)'); ax.set_ylabel('GC (%)')
```

<v-clicks>

- 全局 47.78% 掩盖了真实结构：**5'UTR 77.78% / CDS 53.95% / 3'UTR 42.75%**
- `axvspan` 分段着色 = 第12讲"背景降噪"的静态对应；UTR/CDS 边界来自 GenBank 注释（262..3894）
- 峰谷对应注释：最高窗口 85% 位于 5'UTR，最低 23% 位于 3'UTR：局部 GC 分布与结构分区一致

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/sequence/gc_curve_egfr.png" alt="EGFR mRNA GC 滑窗曲线，UTR/CDS 分段着色（与左侧代码一致）" class="w-full h-[18rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3">

真实数据可揭示结构差异：GC 曲线的局部分布对应转录本的结构注释

</div>

<div v-click class="hebmu-callout hebmu-callout-check mt-3">

我们为什么关心 GC 含量？它有什么生物学意义？

</div>

</div>

</div>

<!-- notes: 边界 261/3894 来自 GenBank 注释（CDS 262..3894，3,633 nt），课堂说明"边界来自注释，并非由曲线算出"。EGFR 5'UTR 高 GC 为真实生物学现象（与翻译调控相关），点到为止。axvspan 三连复用第11讲 OO 接口。追问：为何 5'UTR GC 偏高？（开放讨论约 1 分钟。）右栏 check callout 可先开放问 GC 意义（稳定性、熔解温度、翻译调控等），再汇总到本图分区。-->

---
layout: section
sectionNumber: 3
sectionTitle: '序列标识图：用正则定位 motif'
sectionTitleEn: 'Regex Motifs & Sequence Logo'
---

---
layout: default
---

# 正则回顾：Think Python 3e ch8 要点

```python
import re

re.search(r'ab?c$', 'zac').group()   # 热身题①现场复现 → 'ac'
win = 'EGEKVKIPVAIKELREATSPK'        # 8 物种比对的 VAIK 窗口（下下页见图）
re.search(r'VAIK', win).start()
```

````md magic-move
```python
8
```

```python
8  # 模式从第 9 位开始
```
````

<v-clicks>

- 书 ch8 回顾：`?` 可选、`$` 锚定结尾、`.` 匹配任意字符：正则表达式用于描述字符串模式
- 序列中的 **motif（基序）** = 短保守模式：蛋白激酶活性位点三标志 **VAIK / HRDLAARN / DFG**
- `re.search` 返回匹配对象：`.start()` 给出位置、`.group()` 给出匹配文本：**先定位，再绘图**

</v-clicks>

<!-- notes: 热身题①（ab?c$）现场复现，衔接书 ch8 填空。motif = 模式 = 正则，是本模块的衔接点。生物学一句：EGFR 为受体酪氨酸激酶；VAIK（ATP 结合）、HRDLAARN（催化环）、DFG（激活环）三个位点缺一不可：预期跨物种保守，下一页验证。-->

---
layout: default
---

# motif 搜索：8 个物种的 EGFR

```python
prots = list(SeqIO.parse('demo_data/egfr_orthologs.fasta', 'fasta'))
hits = [re.search(r'VAIK', str(p.seq)) for p in prots]
all(h is not None for h in hits)
[h.start() + 1 for h in hits]
```

````md magic-move
```python
True
742
...
```

```python
True  # 8/8 全中
742  # 人: 742 (K745 所在的片段窗口)
...
```
````

<v-clicks>

- 8 条直系同源蛋白：人 / 小鼠 / 大鼠 / 犬 / 鸡 / 斑马鱼 / 爪蟾 / 变色蜥（RefSeq）
- **VAIK 8/8、HRDLAARN 8/8、DFG 8/8**：活性位点跨物种全部保守
- 人源 VAIK 起始于 742 位：K745 为 EGFR 信号转导的关键残基（一行正则即可精确定位）

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-procedure mt-3">

流程：定位 → 对齐 → 绘图：本课不介绍 MSA 工具，以 **±10 窗口切片** 作为轻量对齐（下一页）

</div>

<!-- notes: egfr_orthologs.fasta 共 8 条（其中 3 条为 XP_ 模型注释；出处与说明见 verify_sequence_data.py docstring）。list(SeqIO.parse(...)) 将迭代器转为列表，8 条可接受；大文件勿一次性 list（口头一句）。K745 可联系临床（EGFR-TKI 耐药相关 T790 为其邻近残基），点到为止。-->

---
layout: default
density: compact
---

# 序列标识图：从窗口到矩阵

<div class="hebmu-columns">

<div>

<div class="[&_pre]:!whitespace-pre [&_pre]:![overflow-wrap:normal]">

```python
import logomaker

W = 10
seqs = []
for p in prots:
    s = str(p.seq)
    c = re.search(r'VAIK', s).start() + 2
    seqs.append(s[c - W:c + W + 1])

counts = logomaker.alignment_to_matrix(seqs).astype(float)
info = logomaker.transform_matrix(counts, center_values=True)
```

</div>

- 窗口切片对齐：8 条 × 21 列：**18/21 列完全保守**（变异集中在 3 列）
- `counts[pos, 字母]` = 该位置上该字母出现了几次（下表为玩具截取）
- `info[pos, 字母]` = 换算后的信息量（bits；`center_values=True` 可正可负）

</div>

<div>

**`counts`（计数矩阵，节选）**

| pos↓ \ AA→ | K | A | I | ⋯ |
|---|---:|---:|---:|---|
| 3 | 6 | 0 | 0 | ⋯ |
| 9 | 0 | 8 | 0 | ⋯ |
| 10 | 0 | 0 | 8 | ⋯ |
| ⋮ | | | | |

**`info`（信息量矩阵，同形节选）**

| pos↓ \ AA→ | K | A | I | ⋯ |
|---|---:|---:|---:|---|
| 3 | 5.33 | −0.67 | −0.67 | ⋯ |
| 9 | −0.67 | 7.33 | −0.67 | ⋯ |
| 10 | −0.67 | −0.67 | 7.33 | ⋯ |
| ⋮ | | | | |

<div class="hebmu-source">

玩具表：真实 8 条 × 21 列经 logomaker 算出后截取 pos 3/9/10 与字母 K/A/I（⋯/⋮ 表其余）

</div>

</div>

</div>

<!-- notes: 两步：alignment_to_matrix（计数）→ transform_matrix（换算信息量）。"计数→信息量"与第12讲"原始数→统计量"同构。玩具格来自真实 pipeline：pos3 有 K×6（另 G/N 各1，表中省略）；pos9/10 为 A/I 全保守（8）。实测全表 info 约 −0.67~7.33 bits。下一页再画 Logo。-->

---
layout: default
---

# 序列标识图：从矩阵到 Logo

```python
logomaker.Logo(info, color_scheme='chemistry')
```

<div class="flex flex-col items-center">

<img src="/sequence/logo_vaik_window.png" alt="VAIK ±10 窗口序列标识图（chemistry 配色，与 Logo(info) 一致）" class="w-full h-[14rem] object-contain rounded shadow" />

</div>

<v-clicks>

- Logo 读法：字母高度 = 该列**信息量**（bits）：越高表示越保守
- 图上可读出 `EGEKVKIPVAIKELREATSPK`：motif 体现在高柱位置
- `color_scheme='chemistry'`：按氨基酸化学性质着色（与上图一致）

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-key mt-3">

序列标识图(sequence logo) = 比对结果的柱状摘要：**按列看保守性，按字母看偏好**

</div>

<!-- notes: Logo 以上一页的 info 为输入。chemistry 配色与 lectures/public/sequence/logo_vaik_window.png 再生一致。对比：logo 与热图都是"矩阵→图"，矩阵含义变为 字母×位置。序列标识图译名已在词表。-->

---
layout: default
---

# logomaker 三处易错点：读报错，改调用

<v-clicks>

**易错点①** `alignment_to_matrix(DataFrame)` → `LogomakerError: sequences must be a list, tuple...`
应传入**字符串列表**，而非 DataFrame

**易错点②** `transform_matrix(counts, center=True)` → `TypeError: unexpected keyword 'center'`
正确参数名为 **`center_values`**

**易错点③** counts 未调用 `.astype(float)` → `TypeError: Invalid value ... for dtype 'int64'`
先转为 float，再做变换

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-procedure mt-3">

通用处理流程 = **读报错最后一行 → `help(函数)` → 修改调用**，三处均现场演示

</div>

<div v-click>

```python
# VS Code：悬停函数名可见签名；Notebook / 终端也可用 help()
help(logomaker.transform_matrix)
```

```text {maxHeight:'9rem'}
Help on function transform_matrix:

transform_matrix(
    df,
    center_values=False,
    normalize_values=False,
    ...
)
    1. Center values:
        Subtracts the mean from each row in df. ...
        To do this, set center_values=True.
```

</div>

<!-- notes: 三处易错均来自 2026-11-15 备课实测（smoke 脚本逐一复现）。教学重点：API 细节可查；"读报错"流程需记住：落实 Think Python ch8 之后的工程习惯。按①②③顺序演示，每处先读报错最后一行。help() 输出为节选：对照易错点②，签名里是 center_values 不是 center。课堂可对比 VS Code 悬停与 help() 两条查参路径。-->

---
layout: section
sectionNumber: 4
sectionTitle: '曼哈顿图：按染色体坐标排列 p 值'
sectionTitleEn: 'The Manhattan Plot'
---

---
layout: default
---

# 从火山图到曼哈顿图

| 对比项 | 火山图 | 曼哈顿图 (Manhattan plot) |
|---|---|---|
| x 轴 | log2FC | **基因组位置**（染色体首尾相接） |
| y 轴 | −log10p | −log10p（同刻度） |
| 关注点 | 变化**方向与幅度** | **位置聚簇** |
| 科学问题 | 哪些基因发生变化 | 显著信号集中在哪些染色体区域 |
| 典型场景 | 差异表达概览 | GWAS 标志图（显著位点如天际线） |

<div v-click class="hebmu-callout hebmu-callout-key mt-3">

同一组 p 值，更换 x 轴即更换科学问题。−log10p 刻度沿用第14讲（本讲第二次使用）：**y 轴不变，变化的是 x**

</div>

<!-- notes: 过渡页：数据同源（deg_results.csv 的 400 基因），仅更换 x 轴。"换轴=换问题"是本模块的核心对照。GWAS/曼哈顿天际线一句话即可，考试不考流行病学。−log10(0.05)=1.30 的阈值线下一页再次绘制。-->

---
layout: default
---

# 位置数据：真实坐标 + 种子模拟

<div class="hebmu-columns">

<div>

**`deg`（`deg_results.csv`，节选）**

| gene | log2fc | p_value | padj | ⋯ |
|---|---:|---:|---:|---|
| EGFR | 1.941 | 4.4×10⁻⁹ | 8.8×10⁻⁷ | ⋯ |
| MET | 1.700 | 3.6×10⁻⁴ | 0.003 | ⋯ |
| BRAF | 0.989 | 0.042 | 0.225 | ⋯ |
| ⋮ | | | | |

</div>

<div>

**`pos`（`gene_positions.csv`，节选）**

| gene | chrom | pos_mb | is_anchor |
|---|---|---:|---:|
| EGFR | 7 | 55.019 | 1 |
| MET | 7 | 116.672 | 1 |
| BRAF | 7 | 140.925 | 1 |
| ⋮ | | | |

</div>

</div>

```python
deg = pd.read_csv('demo_data/deg_results.csv')      # 第14讲同款数据
pos = pd.read_csv('demo_data/gene_positions.csv')   # 400 行位置表
deg_pos = deg.merge(pos, on='gene')                 # 复用 merge
```

<div class="hebmu-cite">20 锚基因：NCBI Gene GRCh38（2026-11-15）；EGFR / MET / BRAF 同在 chr7</div>
<div class="hebmu-cite">380 背景基因：SEED=20261217 模拟（chr1–22 + X，按 GRCh38 染色体长度）</div>

<v-clicks>

- `on='gene'` 复用第10讲的 `merge`：把差异结果接到基因组坐标

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-warning mt-3">

混合数据规范：**真实部分注明来源，模拟部分注明种子**，图注须说明数据来源

</div>

<!-- notes: 向学生说明 gene_positions.csv 的两段构成（延续第14讲对数据透明度的要求）。EGFR/BRAF/MET 同在 chr7 为真实生物学（BRAF 7q34、MET 7q21、EGFR 7p11.2），下一页用于说明"同染色体≠共显著"。merge 复用第10讲知识点。-->

---
layout: default
density: compact
---

# 曼哈顿图绘制：手工 matplotlib

```python
offset = {c: i * 160 for i, c in enumerate(
    [str(c) for c in range(1, 23)] + ['X'])}        # 1–22 + X 首尾相接
deg_pos['nlp'] = -np.log10(deg_pos['p_value'])
x = deg_pos['pos_mb'] + deg_pos['chrom'].map(offset)  # x = 基因组位置 + 累积偏移
sig = deg_pos['padj'] < 0.05                       # 红点 = padj < 0.05（64）
colors = np.where(sig, '#c44e52', '#d9d9d9')       # 线上灰点：p 过线但 padj 未过

fig, ax = plt.subplots(figsize=(9, 4))
ax.scatter(x, deg_pos['nlp'], c=colors, s=14)
ax.axhline(-np.log10(0.05), ls='--', c='grey')      # y=1.30，与第14讲同一阈值
egfr_x = deg_pos.loc[deg_pos.gene == 'EGFR', 'pos_mb'].iloc[0] + offset['7']
ax.annotate('EGFR', xy=(egfr_x, 8.36), xytext=(egfr_x + 40, 7.6),
            arrowprops=dict(arrowstyle='->'))       # 现场为 EGFR 加注释箭头
```

<div class="flex flex-col items-center mt-2">

<img src="/sequence/manhattan_padj.png" alt="曼哈顿图：padj 着色与 EGFR 注释（与上方代码一致）" class="w-full h-[20rem] object-contain rounded shadow" />

</div>

<!-- notes: 偏移字典是分类轴的最简实现（完整曼哈顿图还需染色体交替着色，notebook 完整版用 chrom 序号%2 着色，课堂提一句）。实测最高点：AKT2 chr3 8.51、EGFR chr7 8.36、FYN chr13 8.12。手工 matplotlib 复用第11讲 OO 接口；R 对照页将对比 qqman 的专用包单行调用。-->

---
layout: default
density: compact
---

# chr7 警示：同染色体 ≠ 共显著

<div class="flex flex-col items-center">

<img src="/sequence/manhattan_padj.png" alt="曼哈顿图：chr7 上 EGFR/MET 显著、BRAF 为灰（读图依据）" class="w-full h-[14rem] object-contain rounded shadow" />

</div>

<v-clicks>

- chr7 上两个锚基因显著：EGFR（55.0 Mb，padj 8.8×10⁻⁷）✓ · MET（116.7 Mb，padj 3.0×10⁻³）✓
- **同一条 chr7 的 BRAF（140.9 Mb）：p = 0.0416 刚过未校正阈值，padj = 0.225：灰色**
- 常见误读："点位聚集 = 均有信号"：**位置相邻 ≠ 统计上共显著**
- 显著性由统计检验决定（先看 p，再看 padj），不由染色体编号决定

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-warning mt-3">

读图规则：**先看 y（显著性），再看 x（基因组位置）**，顺序不能颠倒

</div>

<!-- notes: 20 个锚基因实测 12 个显著；chr7 三锚两红一灰：EGFR/MET 显著（padj 8.8×10⁻⁷/3.0×10⁻³）为红，BRAF p=0.0416 过 p 线但 padj=0.225 未过：即上一页"线上灰点"的实例。该反例对应 Thinking 目标：图形可能误导，统计量不会，padj 0.225 明确。小测④即此考点。（注：真实 GWAS 中相邻位点相关常因 LD；本课模拟数据不涉及，口头一句即可。）-->

---
layout: section
sectionNumber: 5
sectionTitle: '画廊指认、R 对照与总结'
sectionTitleEn: 'Gallery, R Crosswalk & Summary'
---

---
layout: default
---

# 画廊指认：序列图概览

<div class="hebmu-columns mt-2">

<div class="flex flex-col items-center gap-2">

<img src="/sequence/plasmid_map.png" alt="质粒图谱" class="w-full h-[18rem] object-contain rounded shadow" />

<div v-click>

- **质粒图谱(plasmid map)**（dna_features_viewer）：环形载体 + 特征箭头：合成生物学常用图型

</div>

</div>

<div class="flex flex-col items-center gap-2">

<img src="/sequence/circos_synteny.png" alt="circos 共线性" class="w-full h-[18rem] object-contain rounded shadow" />

<div v-click>

- **circos / 共线性**（pyCirclize）：染色体弧 + 链接：比较基因组学常用图型

</div>

</div>

</div>

<div v-click>

- 书3 ch11 另有 chord 图（弦图；PyPI 依赖网络 1,081 节点案例），画廊指认即可

</div>

<div v-click class="hebmu-callout hebmu-callout-procedure mt-3">

指认标准：说出**图名** + 说明**适用场景**，不要求复现代码

</div>

<!-- notes: 两图均在备课机渲染（渲染脚本不入库，库也不进课程环境：仅画廊指认，不安装）。书3 ch11 的 chord 案例主题为 PyPI 依赖网络，与本讲序列主题不同源，指认即可。质粒图谱用途一句：构建载体/查询抗性基因位点的标准图。-->

---
layout: default
---

# R 对照：序列分析的对应工具

```r
library(Biostrings)                     # ≈ Biopython 的 Seq/SeqIO
mrna <- readDNAStringSet("egfr_mrna.fasta")

library(ggseqlogo)                      # ≈ logomaker
ggseqlogo(vaik_windows)

qqman::manhattan(gwas_results)          # 曼哈顿图专用包单行调用
```

<v-clicks>

- **Biostrings** ≈ Seq/SeqIO；**ggseqlogo** ≈ logomaker；**qqman** ≈ 本讲手工 matplotlib
- R 侧常见路径是专用包单行调用；Python 侧等价路径多为基于 matplotlib 的组合实现
- 原则不变：工具可更换，"**分析目标 vs 实现方式**"的区分保持不变

</v-clicks>

<!-- notes: qqman 一句话即可（GWAS 专用）。Biostrings 属 Bioconductor（R 的专业包仓库），与 CRAN 并列，一句话定位。三组对应写入速查表第7张。"组合实现"并非贬义：matplotlib 的通用性是第11讲以来强调的底层能力。-->

---
layout: default
---

# 课堂小测（快问快答）

<v-clicks>

1. 热身题（书ch8）：`re.search(r'ab?c$', 'zac')` 匹配到的字符串是？

2. 热身题：`compute('spam', 'space')` 返回什么？

3. `record = SeqIO.read(...)` 的 `record.seq` 是什么类型？因此还具备哪些方法？

4. 曼哈顿图上 BRAF 与 EGFR 同在 chr7，为何 BRAF 是灰色的？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-4" v-click>

答案：① **`'ac'`**（`?` 使 b 可选，`$` 锚定结尾）　② **`'spa'`**（共同字母，保持 word1 顺序）　③ **`Seq` 对象**（因此可调用 `.translate()` 做生物翻译）　④ **padj = 0.225 ≥ 0.05**：其 p = 0.0416 刚过未校正阈值（y 轴），但显著性最终由 padj（多重校正）判定，与染色体位置（x 轴）无关

</div>

<!-- notes: ①②为 ThinkPythonSolutions 热身题（书 ch8 / ch12；Q3 word_counter KeyError 本讲备用未用）。③④为本讲概念自检。③追问"str 也有 translate"，str.translate(table) 做字符映射，Seq.translate 做生物翻译，同名异义（口头一句，避免混淆）。④回指上一页读图规则。-->

---
layout: default
---

# 工具对照速查表（第 7 张·序列版）

| 任务 | R | Python |
|------|------|------|
| 读 FASTA | `readDNAStringSet()` (Biostrings) | `SeqIO.read/parse(f, 'fasta')` |
| 序列对象 | `DNAString` | `Seq` |
| 碱基计数 | `letterFrequency()` | `seq.count(b)` / 字典推导式 |
| 翻译蛋白 | `translate()` (Biostrings) | `seq.translate(to_stop=True)` |
| 找 motif | `matchPattern()` | `re.search(pattern, s)` |
| GC 含量 | 自定义 `gc()`（第2讲） | `gc_content()`（第9讲） |
| 序列标识图 | `ggseqlogo()` | `logomaker.Logo()` |
| 曼哈顿图 | `qqman::manhattan()` | 手工 matplotlib（本讲） |

<div class="mt-2 text-sm">课后发放 PDF：七张速查表汇总：R↔Python、R↔Pandas、ggplot2↔matplotlib、三方表、pheatmap 对照、全系列表、序列版</div>

<!-- notes: 第七张覆盖序列维度。GC 一行的教学点：R 与 Python 均依赖自定义函数："库未提供时自行实现"（第9讲函数课的意义）。qqman 与手工实现对照呼应上一页。至此速查表系列全部完成，供第16讲总结使用。-->

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**对象入门 + 字符串统计 + 正则定位 motif + 序列标识图 + 曼哈顿图 = 序列绘图入门**

</div>

<v-clicks>

1. **对象入门**：`Seq` = 数据（字符串）+ 方法（translate）：`对象.方法` 复用既有知识
2. **GC 滑窗**：复用第9讲函数 → 393 个窗口 → 曲线显示 5'UTR 77.78% 的局部 GC 分布
3. **Logo**：正则定位 VAIK → ±10 窗口 → 18/21 列保守，柱高对应保守程度
4. **曼哈顿图**：更换 x 轴即更换问题；BRAF 反例确立"先 y 后 x"的读图规则

</v-clicks>

<div v-click class="mt-4">

下一讲：**第16讲 综合报告**，课程收官：从数据探索到图形再到 HTML 交付的全流程回顾

</div>

<!-- notes: 四点对应学习目标 K×2 + A×2 + T×1。带走一句话：序列分析的本质是"字符串统计"。第9讲函数复用、第14讲 −log10p 刻度与悬停思路，三条线索在本讲汇合：第16讲做全景总结。-->

---
layout: default
---

# 课后作业（12-24 交）

<div class="text-sm">

1. **碱基组成 + GC 曲线**：EGFR mRNA → 组成条形图 + GC 滑窗曲线（w=100、step=25，`axvspan` 标注 UTR/CDS）→ PNG。核对：整体 GC≈**47.78%**、5'UTR≈**77.78%**

2. **EcoRI 位点**：在 EGFR mRNA 中查找限制酶 EcoRI 识别序列 `GAATTC`（正则或 `count` 均可）。先估计再核对，实测 **8** 处（其中 3'UTR 内 3 处）

3. **序列标识图**：8 条直系同源序列的 **HRDLAARN** ±10 窗口 → logo PNG；写出（或标出）最保守的列

</div>

选做（不计分）：Think Python ch8 / ch12 习题各两道，对照 `soln/` 自查（答案仓库链接见课程主页）。

<!-- notes: 作业核对数字均经 2026-11-15 实测（verify_sequence_data.py 可复现）：GC 47.78%、5'UTR 77.78%、EcoRI 8 处（554/2392/3160/4532/5175/9246/9405/9767）。作业2"先估计再核对"训练数量直觉。作业3 与课堂 VAIK 流程平行（更换 motif 重做），检验迁移。选做回指书习题与 soln 对照（地图 row 15）。-->

---
layout: default
---

# 预告：下一讲

```mermaid
flowchart LR
    A["第9-10讲\nPandas"] --> B["第11-13讲\n静态图三连"]
    B --> C["第14讲\nPlotly交互"]
    C --> D["第15讲\n序列绘图"]
    D --> E["第16讲\n综合报告"]
```

**第16讲 综合报告** · 2026-12-24（周四 6–7节）

- 课程收官：数据探索（9–10）→ 绘图三连（11–13）→ 交互与序列（14–15），七张速查表汇总
- 综合小项目：选定一个课程数据集，完成"读入 → 绘图 → 图注 + 结论"，提交 notebook + HTML
- 前后呼应：第1讲"为什么要编程"的问题，作最后一次回答

<div class="hebmu-callout hebmu-callout-procedure mt-3">

预习：重看七张速查表 + 第9讲"数据探索四件套"页。思考：若只能向临床医生交付**一张图**，选择哪张、依据是什么？

</div>

<!-- notes: 综合报告任务细节课堂宣布（本页仅预告方向）。思考题无标准答案，用作收官课讨论引子：鼓励学生给出理由（交互可查？静态可靠？）。第16讲为考试范围最后一块，开场可带复习策略（期末考试范围=slides）。-->

---
layout: end
endMessage: '谢谢聆听'
endMessageEn: 'Thank You'
---
