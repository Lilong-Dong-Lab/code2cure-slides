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
- 复述"对象 = 数据 + 方法"，说出 `Seq` 是课程第一个"现成对象"（Think Python ch14 引言的落地）
- 说出 FASTA 格式两要素：`>header` 头行 + 序列行；`SeqIO` 一行流读写

**Ability**
- 用 `re.search` 在蛋白序列里找 motif（VAIK / HRDLAARN / DFG，8 条直系同源蛋白实测全中）
- 用 logomaker 画序列标识图；用 matplotlib 手工画 GC 滑窗曲线与曼哈顿图

**Thinking**
- 序列分析的本质 = **字符串统计** —— 一条 "ATCG…" 怎么变成可以画图的数据（第14讲预告之问的答案）
- 读图规则：曼哈顿图**先看 y（显著性）再看 x（位置）**——同染色体 ≠ 共显著

<!-- notes: 前测（举手调查）：预习跑通 chap08 填空的举手？重看第9讲 GC 函数页的举手？见过 FASTA 文件的举手？开场即答第14讲预告之问（字符串怎么变图），首尾呼应。-->

---
layout: table-of-contents
contentTitle: '目录 | Contents'
contentItems:
  - 对象登场：Seq 与 SeqIO
  - 碱基组成与 GC 滑窗：第9讲函数回归
  - 序列标识图：正则找 motif
  - 曼哈顿图：把 p 值排上染色体
  - 认脸画廊、R 对照与总结
---

<!-- notes: 五个模块。主线一句话：前几讲的数据都是"表格"，本讲回到序列本身——字符串的主场。第9讲造的 GC 函数正式回归；第14讲的 −log10p 刻度与 hover 思想也会师。数据全部真实：人 EGFR mRNA（NM_005228.5，9,905 nt）+ 8 物种直系同源蛋白（NCBI RefSeq，2026-11-15 抓取，演示目录内定格）。-->

---
layout: section
sectionNumber: 1
sectionTitle: '对象登场：Seq 与 SeqIO'
sectionTitleEn: 'Objects Enter: Seq & SeqIO'
---

---
layout: default
---

# 回望：第9讲的 GC 函数

```python
def gc_content(seq, digits=1):
    """计算DNA序列的GC含量(%)"""
    seq = seq.upper()
    gc = seq.count("G") + seq.count("C")
    return round(gc / len(seq) * 100, digits)
```

<v-clicks>

- 第9讲亲手造的函数今天**正式回归**：输入字符串 → 返回 GC 百分数
- 第14讲预告之问的答案先给一半：字符串"变图"的第一步 = **把字符串变成数值**（统计）
- 但它输入的是 `str`——序列分析的标准工具是**对象**。先认识它，再回来用函数

</v-clicks>

<!-- notes: 开场即还上第14讲预告（"字符串的主场回归"）。gc_content 就是第9讲那一版（含 digits 默认参数），一字未改——"好函数会被反复复用"本身就是教学点。追问一句：GC("ATGGCGTAA")=44.4%，现场心算核对。过渡：字符串够用吗？为什么还要对象？-->

---
layout: default
---

# 对象与方法：Think Python ch14 引言

<v-clicks>

- 书 ch14 引言：**函数组织代码，类型组织数据** —— 下一步：自定义类型（对象）
- 对象 = 数据 + 方法；方法 = 对象"自带的函数"：`seq.count("G")` ≈ `count(seq, "G")` 换了个写法
- 点语法 `对象.方法(参数)` 你一直在用：`df.plot()`、`ax.scatter()`、`fig.write_html()` —— 全是对象方法
- 本讲不学**写**类，先学会**用**现成对象 —— Biopython 的 `Seq` 是最好的第一课

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

对象的第一课不是"定义类"，而是"**认方法**"——`dir(对象)` 与 `help()` 是两把钥匙

</div>

<!-- notes: 只讲10分钟，为 Seq 铺垫"为什么用对象"：前几讲的 DataFrame/Axes/Figure 其实早就是对象，本讲第一次把这个词点破。ThinkPython repo blank/chap14.ipynb 可课堂演示引言段。书里 Programmer-defined types 一句话点到：本课不写类，ch15-16 都用现成对象。-->

---
layout: default
---

# Seq 对象：像 str，但多一手

```python
from Bio.Seq import Seq

seq = Seq("ATGGCGTAA")
seq.count("G")        # 2 —— 与 str 相同
seq[2:5]              # Seq('GGC') —— 切片照旧
seq.translate()       # Seq('MA*') —— str 没有的方法！
```

<v-clicks>

- `Seq` 像 `str`：可切片、可 count、可 len —— 第8讲的字符串功夫直接迁移
- **多的一手**：`translate()`（翻译成蛋白）、`complement()`、`transcribe()` —— 序列语义的方法
- `str(seq)` 随时变回字符串；`Seq("...")` 从字符串造对象 —— **双向通行**
- 第9讲的 `gc_content(seq)` 拿到 Seq 照样能算（count/upper/len 它都会）

</v-clicks>

<!-- notes: 现场实测三行。"像 str"是关键卖点：不换脑、只加方法。translate 的 * 是终止符（下页 FASTA 里 CDS 翻译会再遇）。Biopython 是生信 Python 的事实标准库——一句话定位。追问：gc_content(Seq("ATGGCGTAA")) 返回？（44.4——Seq.upper() 返回 Seq，count/len 照常，函数无需任何修改。这是"像 str"的最好证明。）-->

---
layout: default
---

# SeqIO：FASTA 一行流

```python
from Bio import SeqIO

mrna = SeqIO.read('demo_data/egfr_mrna.fasta', 'fasta')
mrna.id          # 'NM_005228.5'
len(mrna.seq)    # 9905 —— 人 EGFR mRNA 全长
```

<v-clicks>

- FASTA 两要素：`>NM_005228.5 ...` **头行** + 序列行 —— 生信最通用的序列格式（认脸）
- `SeqIO.read` 读单条；`SeqIO.parse` 读多条（返回迭代器，8 条蛋白就用它）
- `record` = 头（`id` / `description`）+ `seq` —— **属性点出来**，不用自己解析文本

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3">

数据出处：`egfr_mrna.fasta` = NCBI RefSeq 真实记录 NM_005228.5（2026-11-15 抓取定格，校验脚本 `demo_data/verify_sequence_data.py`）

</div>

<!-- notes: 认识 FASTA 的"脸"：头行 > 开头，序列任意行宽。README 式交代数据出处（真实记录、可复核）。追问：record.seq 是什么类型？（Seq——所以 translate 可用。）过渡：一条 mRNA 能讲什么故事？先数碱基。-->

---
layout: break
breakMinutes: 10
---

休息后继续：GC 滑窗、序列标识图与曼哈顿图

---
layout: section
sectionNumber: 2
sectionTitle: '碱基组成与 GC 滑窗'
sectionTitleEn: 'Composition & the GC Slide'
---

---
layout: default
---

# 碱基组成：数一数

```python
comp = {b: mrna.seq.count(b) for b in 'ACGT'}
comp        # {'A': 2736, 'C': 2451, 'G': 2282, 'T': 2436}
gc = (comp['G'] + comp['C']) / sum(comp.values()) * 100
gc          # 47.78
```

<v-clicks>

- 字典推导式 + `count()`：四行算清 9,905 nt 的组成 —— A 27.6% / C 24.7% / G 23.0% / T 24.6%
- 自检习惯：`sum(comp.values()) == 9905`（与 `len` 对上才继续）
- 整体 GC = **47.78%** —— 这个数字本身不讲故事，**分段**才讲（下一页）

</v-clicks>

<!-- notes: 思考题答案此刻完整落地：字符串→数值（计数）→比例→（作业画条形图）。sum==len 的自检是工程习惯，念一遍。这四行就是"字符串统计"的最小完整案例。过渡：47.78% 接近一半，看起来"平平无奇"？全表平均是会骗人的——分段。-->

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
len(gcs)        # 393 个窗口
```

<v-clicks>

- 滑窗 = **切片 + 函数复用**：窗口 w=100、步长 25 → 393 个 GC 值
- 列表推导式一行造出整条曲线的原料（第9讲知识点回归）
- 窗口大小是**参数**：太小抖动（噪声）、太大抹平（失真）—— w=100 是折中

</v-clicks>

<!-- notes: pandas 的 rolling（滚动窗口）是同一思想的现成封装——一句话带过，这里手写为看清机制。实测两个极端：min 23.00 @ 8076、max 85.00 @ 26，下一页看图。窗口大小权衡口头举例：w=10 逐点抖、w=1000 曲线变直线。-->

---
layout: default
---

# GC 曲线：真实转录本的"地貌"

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
- `axvspan` 分段上色 = 第12讲"背景降噪"的静态版；UTR/CDS 边界来自 GenBank 注释（262..3894）
- 峰谷即注释：最高窗口 85% 落在 5'UTR，最低 23% 落在 3'UTR —— 一眼看出"地貌"

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

真实数据自会讲故事 —— GC 曲线的"地貌"就是转录本的结构注释

</div>

<!-- notes: 边界 261/3894 是 GenBank 注释给的（CDS 262..3894，3,633 nt），课堂说清"边界是注释、不是算出来的"。EGFR 5'UTR 高 GC 是真实生物学（与翻译调控相关），点到为止不展开。axvspan 三连是第11讲 OO 接口回归。追问：为什么 5'UTR 这么 GC？（开放讨论 1 分钟即可。）-->

---
layout: section
sectionNumber: 3
sectionTitle: '序列标识图：正则找 motif'
sectionTitleEn: 'Regex Motifs & the Sequence Logo'
---

---
layout: default
---

# 正则回望：书 ch8 的功夫

```python
import re

re.search(r'ab?c$', 'zac').group()   # 热身题①现场复现 → 'ac'
win = 'EGEKVKIPVAIKELREATSPK'        # 8 物种比对的 VAIK 窗口（下下页见图）
re.search(r'VAIK', win).start()      # 8 —— 模式从第 9 位开始
```

<v-clicks>

- 书 ch8 回望：`?` 可选、`$` 锚定结尾、`.` 任意字符 —— 正则就是"模式的字符串"
- 序列里的 **motif（基序）** = 短保守模式：蛋白激酶活性位点三标志 **VAIK / HRDLAARN / DFG**
- `re.search` 返回匹配对象：`.start()` 给位置、`.group()` 给匹配文本 —— **找得到才谈得上画**

</v-clicks>

<!-- notes: 热身题①（ab?c$）现场重放，衔接书 ch8 填空。motif=模式=正则，这个等号是本模块的桥。一句生物学：EGFR 是受体酪氨酸激酶，VAIK（ATP 结合）、HRDLAARN（催化环）、DFG（激活环）三个位点缺一不可——所以它们应当"跨物种保守"，下一页验证。-->

---
layout: default
---

# motif 搜索实战：8 个物种的 EGFR

```python
prots = list(SeqIO.parse('demo_data/egfr_orthologs.fasta', 'fasta'))
hits = [re.search(r'VAIK', str(p.seq)) for p in prots]
all(h is not None for h in hits)     # True —— 8/8 全中
[h.start() + 1 for h in hits]        # 人：742（K745 所在窗口）
```

<v-clicks>

- 8 条直系同源蛋白：人 / 小鼠 / 大鼠 / 犬 / 鸡 / 斑马鱼 / 爪蟾 / 变色蜥（RefSeq）
- **VAIK 8/8、HRDLAARN 8/8、DFG 8/8** —— 活性位点跨物种全保守
- 人的 VAIK 起于 742 位：K745 正是 EGFR 信号转导的关键残基（定位精度 = 一行正则）

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3">

先找到、再对齐、后画图 —— 本课不教 MSA 工具，**±10 窗口切片**充当轻量比对（下一页）

</div>

<!-- notes: egfr_orthologs.fasta 共 8 条（其中 3 条 XP_ 模型注释，出处与告示见 verify_sequence_data.py docstring）。"list(SeqIO.parse(...))"是把迭代器收进列表——8 条内存无所谓，大文件就别 list（口头一句）。K745 是临床话题（EGFR-TKI 耐药相关的 T790 是它的邻居），点到为止。-->

---
layout: default
---

# 序列标识图：从窗口到 Logo

```python
import logomaker

W = 10
seqs = []
for p in prots:
    s = str(p.seq)
    c = re.search(r'VAIK', s).start() + 2   # 中心 = motif 中点（I 位）
    seqs.append(s[c - W:c + W + 1])         # ±10 窗口切片

counts = logomaker.alignment_to_matrix(seqs).astype(float)
info = logomaker.transform_matrix(counts, center_values=True)
```

<v-clicks>

- 窗口切片"对齐"：8 条 × 21 列 —— **18/21 列完全保守**（变化只集中在 3 列）
- Logo 语法：每个字母的高度 = 该列的**信息量**（bits）—— 高字母 = 强保守
- 图上能读出 `EGEKVKIPVAIKELREATSPK`—— motif 藏在一排"塔"里

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

序列标识图(sequence logo) = 比对结果的"柱状摘要" —— **列看保守，字母看偏好**

</div>

<!-- notes: 两步走：alignment_to_matrix（计数）→ transform_matrix（换算信息量）——"计数→信息量"与第12讲"原始数→统计量"同构。实测 info 范围 −0.67~7.33 bits。血缘：logo 与热图都是"矩阵→图"，只是矩阵含义变成 字母×位置。序列标识图 gloss 已在词表。-->

---
layout: default
---

# logomaker 三坑：读报错，改调用

<v-clicks>

**坑①** `alignment_to_matrix(DataFrame)` → `LogomakerError: sequences must be a list, tuple...`
—— 传**字符串列表**，不是 DataFrame

**坑②** `transform_matrix(counts, center=True)` → `TypeError: unexpected keyword 'center'`
—— 参数名是 **`center_values`**

**坑③** counts 忘了 `.astype(float)` → `TypeError: Invalid value ... for dtype 'int64'`
—— 先转 float 再变换

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3">

坑的通用解法 = **读报错最后一行 → `help(函数)` → 改调用** —— 三连全部现场演示

</div>

<!-- notes: 三个坑都是 2026-11-15 备课实测的真实报错（smoke 脚本逐一踩过）。教学价值：API 细节记不住没关系，"读报错"的流程记得住——Think Python ch8 之后的工程习惯落地。现场按坑①②③顺序踩给学生看，每踩一个读一次报错最后一行。-->

---
layout: section
sectionNumber: 4
sectionTitle: '曼哈顿图：把 p 值排上染色体'
sectionTitleEn: 'The Manhattan Plot'
---

---
layout: default
---

# 从火山图到曼哈顿图

<v-clicks>

- 火山图：x = log2FC，y = −log10p —— 看**变化方向**
- 曼哈顿图(Manhattan plot)：x = **基因组位置**（按染色体首尾相接），y = −log10p —— 看**位置聚簇**
- 同一组 p 值，换一个 x 轴 = 换一个科学问题："哪些基因变了" → "**信号堆在哪条染色体**"
- 名字由来：显著信号像高楼 —— 曼哈顿天际线（GWAS 全基因组关联研究的标志性图）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

−log10p 的"倒数感"刻度继续服役（第14讲引入，本讲第二次使用）—— **y 轴没变，变的是 x**

</div>

<!-- notes: 桥页：数据同源（deg_results.csv 的 400 基因），只换 x 轴。这个"换轴=换问题"的对照是本模块的点题句。GWAS/曼哈顿天际线一句话即可，考试不考流行病学。−log10(0.05)=1.30 这条阈值线下页还要画第二次。-->

---
layout: default
---

# 位置数据：真实坐标 + 种子模拟

```python
deg = pd.read_csv('demo_data/deg_results.csv')      # 第14讲老朋友
pos = pd.read_csv('demo_data/gene_positions.csv')   # 400 行位置表
deg_pos = deg.merge(pos, on='gene')                 # merge 回归
```

<v-clicks>

- 20 个**锚基因**：真实 GRCh38 坐标（NCBI Gene，2026-11-15 查询定格）
  —— EGFR chr7: 55.0 Mb · MET chr7: 116.7 Mb · BRAF chr7: 140.9 Mb（三个锚点同在 7 号！）
- 380 个背景基因：种子模拟撒点（SEED=20261217，chr1–22 + X，按 GRCh38 染色体长度）
- 列：`gene / chrom / pos_mb / is_anchor` —— `merge` 回归（第10讲）

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3">

混合数据规范：**真实部分注明来源、模拟部分注明种子** —— 图注要能说清"数据从哪来"

</div>

<!-- notes: gene_positions.csv 的两段构成要向学生交代清楚（诚实原则延续第14讲"视角即参数"）。EGFR/BRAF/MET 同在 chr7 是真实生物学（BRAF 7q34、MET 7q21、EGFR 7p11.2）——下一页正是用它们讲"同染色体≠共显著"。merge 是第10讲知识点回归。-->

---
layout: default
---

# 曼哈顿图成图：手工 matplotlib

```python
offset = {c: i * 160 for i, c in enumerate(
    [str(c) for c in range(1, 23)] + ['X'])}        # 染色体首尾相接
deg_pos['nlp'] = -np.log10(deg_pos['p_value'])
x = deg_pos['pos_mb'] + deg_pos['chrom'].map(offset)
sig = deg_pos['padj'] < 0.05                       # 显著性由 padj 定（多重校正）
colors = np.where(sig, '#c44e52', '#d9d9d9')

fig, ax = plt.subplots(figsize=(9, 4))
ax.scatter(x, deg_pos['nlp'], c=colors, s=14)
ax.axhline(-np.log10(0.05), ls='--', c='grey')      # y = 1.30
egfr_x = deg_pos.loc[deg_pos.gene == 'EGFR', 'pos_mb'].iloc[0] + offset['7']
ax.annotate('EGFR', xy=(egfr_x, 8.36), xytext=(egfr_x + 40, 7.6),
            arrowprops=dict(arrowstyle='->'))
```

<v-clicks>

- x 轴 = 23 条染色体（1–22 + X）**首尾相接**一条街：位置 + 染色体累积偏移
- 阈值线 y = −log10(0.05) = **1.30** —— 与第14讲同一条线，第二次服役（p 的初筛线）
- 红点 = `padj < 0.05`（64 个）；线上仍有灰点：p 过线但 padj 没过 —— **多重校正是终审**
- EGFR 注释箭头现场加

</v-clicks>

<!-- notes: 偏移字典是"因子轴"的最简实现（真曼哈顿图还要染色体交替色——notebook 完整版有 chrom 序号%2 上色小技巧，课堂提一句）。实测 top 点：AKT2 chr3 8.51、EGFR chr7 8.36、FYN chr13 8.12。手工 matplotlib 是第11讲 OO 接口回归——"专用包一行流"的 R 对照页会再提 qqman。-->

---
layout: default
---

# chr7 的警示：同染色体 ≠ 共显著

<v-clicks>

- chr7 上两个锚显著：EGFR（55.0 Mb，padj 8.8×10⁻⁷）✓ · MET（116.7 Mb，padj 3.0×10⁻³）✓
- **同一条 chr7 的 BRAF（140.9 Mb）：p = 0.0416 刚过初筛线，padj = 0.225 —— 灰色**
- 曼哈顿图常见误读："点挤在一起 = 都有信号" —— **位置相邻 ≠ 统计相关**
- 显著性由统计检验说了算（p 初筛 → padj 终审），不来自染色体门牌号

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3">

读图规则：**先看 y（有多显著），再看 x（在哪里）** —— 顺序不能反

</div>

<!-- notes: 20 个锚基因实测 12 个显著；chr7 三锚两红一灰：EGFR/MET 显著（padj 8.8×10⁻⁷/3.0×10⁻³）红，BRAF p=0.0416 刚过 p 线但 padj=0.225 出局——正是上一页"线上灰点"的活例子。这个反例是本讲 Thinking 目标的落点：图会骗人，数字不会——padj 0.225 摆在那里。小测④ 即此考点。（注：真实 GWAS 里相邻点相关的情形是 LD，本课模拟数据不涉及，口头一句即可。）-->

---
layout: section
sectionNumber: 5
sectionTitle: '认脸画廊、R 对照与总结'
sectionTitleEn: 'Gallery, R Crosswalk & Summary'
---

---
layout: default
---

# 认脸画廊：序列图全家福

<div class="grid grid-cols-2 gap-4 mt-2">
<img src="/sequence/plasmid_map.png" alt="质粒图谱" class="h-44 rounded shadow" />
<img src="/sequence/circos_synteny.png" alt="circos 共线性" class="h-44 rounded shadow" />
</div>

<v-clicks>

- **质粒图谱(plasmid map)**（dna_features_viewer）：环形载体 + 特征箭头 —— 合成生物学的日常图
- **circos / 共线性**（pyCirclize）：染色体弧 + 链接 —— 比较基因组学认脸
- 书3 ch11 还有 chord 图（弦图，PyPI 依赖网络 1,081 节点案例）—— 画廊指认即可

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3">

认脸标准：说出**图名** + 说出"**什么时候会用到它**"—— 不要求复现代码

</div>

<!-- notes: 两张图均为备课机渲染（渲染脚本不入课程仓库，库也不进课程环境——画廊级认脸，不装机）。书3 ch11 的 chord 案例是"PyPI 依赖网络"，与本讲序列主题不同源，指认即可。质粒图谱的用途一句：构建载体/查抗性基因位点的标准图。-->

---
layout: default
---

# R 对照：序列也有生态位

```r
library(Biostrings)                     # ≈ Biopython 的 Seq/SeqIO
mrna <- readDNAStringSet("egfr_mrna.fasta")

library(ggseqlogo)                      # ≈ logomaker
ggseqlogo(vaik_windows)

qqman::manhattan(gwas_results)          # 曼哈顿图专用包一行流
```

<v-clicks>

- **Biostrings** ≈ Seq/SeqIO；**ggseqlogo** ≈ logomaker；**qqman** ≈ 本讲手工 matplotlib
- R 生态的"专用包一行流"传统：专业图有专业包，Python 这边等价物是"手工拼装"
- 主线不变：工具在换，"**要什么 vs 怎么画**"这条轴没变过

</v-clicks>

<!-- notes: qqman 一句话即可（GWAS 专用）。Biostrings 属 Bioconductor 生态（R 的专业包仓库），与 CRAN 并列，一句话定位。三组对应进速查表第7张。"手工拼装"不是贬义：matplotlib 的通用性正是第11讲以来反复说的"底层钥匙"。-->

---
layout: default
---

# 课堂小测（快问快答）

<v-clicks>

1. 热身题（书ch8）：`re.search(r'ab?c$', 'zac')` 匹配到的字符串是？

2. 热身题（题库综合）：`compute('spam', 'space')` 返回什么？

3. `record = SeqIO.read(...)` 的 `record.seq` 是什么类型？它因此多会哪一招？

4. 曼哈顿图上 BRAF 与 EGFR 同在 chr7，为何 BRAF 是灰色的？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-4" v-click>

答案：① **`'ac'`**（`?` 让 b 可选，`$` 锚定结尾）　② **`'spa'`**（共同字母，保持 word1 顺序）　③ **`Seq` 对象**（因此会 `.translate()` 翻译）　④ **padj = 0.225 ≥ 0.05** —— 它的 p = 0.0416 刚过初筛线（y 轴），但显著性最终由 padj（多重校正）定，与染色体位置（x 轴）无关

</div>

<!-- notes: ①②为 ThinkPythonSolutions 题库热身题（assessments/quiz_bank 第15讲，Q3 word_counter KeyError 本讲备用未上）。③④为本讲概念自检。③追问"str 也有 translate 啊？"——str.translate(table) 翻译的是字符映射表，Seq.translate 是生物翻译，同名词不同语义（口头一句，防混淆）。④回指上一页读图规则。-->

---
layout: default
---

# 全家族速查表（第 7 张·序列版）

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

<div class="mt-2 text-sm">课后发 PDF 版 —— 七张速查表收齐：R↔Python、R↔Pandas、ggplot2↔matplotlib、三方表、pheatmap对照、全家族表、序列版</div>

<!-- notes: 第七张=序列维度全家福。GC 一行是本讲的梗：R 与 Python 都靠自定义函数——"现成库没有的，自己造"（第9讲函数课的意义）。qqman vs 手工对照呼应上一页。至此速查表系列全部收齐，第16讲总结课的素材。-->

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**对象登场 + 字符串统计 + 正则找 motif + 序列标识图 + 曼哈顿图 = 序列绘图入门**

</div>

<v-clicks>

1. **对象第一课**：`Seq` = 数据（字符串）+ 方法（translate）—— `对象.方法` 全程复用旧知
2. **GC 滑窗**：第9讲函数回归 → 393 个窗口 → 曲线读出 5'UTR 77.78% 的真实"地貌"
3. **Logo**：正则定位 VAIK → ±10 窗口 → 18/21 列保守 —— "塔高即保守"
4. **曼哈顿**：换 x 轴换问题，BRAF 反例立下"先 y 后 x"的读图规则

</v-clicks>

<div class="mt-4">

下一讲：**第16讲 综合报告** —— 课程收束：从数据探索到图到 HTML 交付的全链条回望

</div>

<!-- notes: 四点对应学习目标 K×2 + A×2 + T×1。带走一句话：序列分析的本质是"字符串统计"。第9讲函数回归、第14讲 −log10p 刻度与 hover 思想，三条伏线全部还上——第16讲收全景。-->

---
layout: default
---

# 课后作业（12-24 交）

<div class="text-sm">

1. **碱基组成 + GC 曲线**：EGFR mRNA → 组成条形图 + GC 滑窗曲线（w=100、step=25，`axvspan` 标注 UTR/CDS）→ PNG。核对：整体 GC≈**47.78%**、5'UTR≈**77.78%**

2. **EcoRI 位点**：在 EGFR mRNA 里找限制酶 EcoRI 的识别序列 `GAATTC`（正则或 `count` 皆可）。先猜后查——实测 **8** 处（3'UTR 里就有 3 处）

3. **序列标识图**：8 条 ortholog 的 **HRDLAARN** ±10 窗口 → logo PNG；写出（或标出）最保守的列

</div>

选做（不计分）：Think Python ch8 / ch12 习题各两道，对照 `soln/` 自查（答案仓库链接见课程主页）。

<!-- notes: 作业核对数字全部 2026-11-15 实测（verify_sequence_data.py 可复现）：GC 47.78%、5'UTR 77.78%、EcoRI 8 处（554/2392/3160/4532/5175/9246/9405/9767）。作业2"先猜后查"练直觉。作业3 与课堂 VAIK 版平行（换 motif 重走流程）——检验迁移。选做回指书习题与 soln 对照（地图 row 15）。-->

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

- 课程收束：数据探索（9–10）→ 绘图三连（11–13）→ 交互与序列（14–15）—— 七张速查表合体
- 综合小项目：选一个课程数据集，从读到图到"图注 + 结论"，交 notebook + HTML
- 首尾呼应：第1讲"为什么要编程"之问，最后一次回答

<div class="hebmu-callout hebmu-callout-procedure mt-3">

预习：重看七张速查表 + 第9讲"数据探索四件套"页。思考：如果只能给临床医生留**一张图**，你留哪张、为什么？

</div>

<!-- notes: 综合报告的任务细节课堂宣布（本页只预告方向）。思考题无标准答案，是收束课的讨论引子——期待学生用各自理由（交互可查？静态可靠？）。第16讲是考试范围最后一块，开场带复习策略（期末考试范围=slides）。-->

---
layout: end
endMessage: '谢谢聆听'
endMessageEn: 'Thank You'
---
