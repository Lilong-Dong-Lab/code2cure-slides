---
theme: hebmu
title: 第十一讲 Matplotlib基础绘图
info: |
  生物信息学应用语言课程 — 第十一讲
  Matplotlib基础绘图 (Basic Plotting with Matplotlib)
  河北医科大学 · 生物信息学专业
layout: cover
coverAuthor: '董立龙'
coverDate: '2026-11-19'
courseName: '生物信息学应用语言'
courseNameEn: 'The Languages in Bioinformatics'
sessionNumber: 11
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
exportFilename: ch11-matplotlib-basics
---

# 第十一讲 Matplotlib基础绘图
## Basic Plotting with Matplotlib

---
layout: default
---

# 本讲学习目标 Learning Objectives

**Knowledge**
- 复述 Figure（画布）/ Axes（画纸）/ Axis（坐标轴）的层次关系
- 区分 pyplot 快速接口与面向对象接口（`fig, ax = plt.subplots()`）
- 说出五类基础图形函数：`scatter` / `plot` / `bar` / `hist` / `boxplot`

**Ability**
- 用 `plt.subplots(2,2)` 创建多子图并在 `axes[i,j]` 上分别作图
- 调整颜色、线型、标记、图例、坐标轴标签与刻度旋转
- 用 `fig.savefig(dpi=300)` 保存出版级图形（PNG/PDF）

**Thinking**
- 可视化是科学交流的语言 —— 设计不当的图形会误导读者
- 命令式 vs 声明式：matplotlib 与 ggplot2 的哲学差异，决定你"怎么想"绘图

<!-- notes: 前测（举手调查）：预习材料里打开过matplotlib文档的？前 8 讲画过ggplot2箱线图的？听说过"面向对象绘图"这个词的？根据举手情况决定模块一节奏。-->

---
layout: table-of-contents
contentTitle: '目录 | Contents'
contentItems:
  - 从ggplot2到matplotlib：两种接口
  - Figure/Axes体系与五类基础图形
  - 图形定制：颜色、坐标轴、图例与注释
  - 多子图布局与图形保存
  - 总结、小测与作业
---

<!-- notes: 五个模块。上半节：接口之辨+五类基础图；下半节：定制+多子图+保存。演示数据仍是 lung_clinical.csv 与 expr_matrix.csv —— 一套数据贯穿到底。-->

---
layout: section
sectionNumber: 1
sectionTitle: '两种绘图接口与Figure/Axes体系'
sectionTitleEn: 'Two APIs & the Figure/Axes Tree'
---

---
layout: default
---

# 从ggplot2到matplotlib：声明式 vs 命令式

<div class="hebmu-columns">

<div>

- **matplotlib（命令式）**：你指挥"怎么画" —— 先建画布，再一张纸一张纸地画，每一步自己安排

</div>

<div>

- **ggplot2（声明式）**：你说"要什么" —— `aes(x, y, color=stage) + geom_boxplot()`，图层自动叠加

</div>

</div>

<div class="hebmu-columns">

<div>

```python
# Python：你指挥每一步（本讲）
fig, ax = plt.subplots()
ax.boxplot(groups)
```

</div>

<div>

```r
# R：声明你要什么（第4讲）
ggplot(lung, aes(stage, egfr_expr)) + geom_boxplot()
```

</div>

</div>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

matplotlib 是 Python 可视化的**地基** —— Seaborn、pandas.plot 都建在上面（第12讲见）；学会它，高层库的报错你才看得懂

</div>

<!-- notes: 课程思政点：matplotlib免费开源，替代商业绘图软件。强调两种哲学没有优劣——快速探索ggplot2/Seaborn更省，精细定制matplotlib更强。过渡：先认识对象体系。-->

---
layout: default
hideFrame: true
density: compact
---

# Figure与Axes：画布与画纸

<div class="hebmu-columns">

<div>

- **Figure 画布**：顶层容器，一张导出的 PNG/PDF 对应一个 Figure
- **Axes 画纸**：真正的绘图区（含 x/y 轴、刻度、标题），一张 Figure 可摆多张画纸
- **Axis 坐标轴**：画纸边缘的"尺子"（x 轴 / y 轴对象）

````md magic-move
```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots()   # 1张画布 + 1张画纸
print(type(fig))
print(type(ax))
```

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots()   # 1张画布 + 1张画纸
print(type(fig))
<class 'matplotlib.figure.Figure'>
print(type(ax))
<class 'matplotlib.axes._axes.Axes'>
```
````

<div class="hebmu-callout hebmu-callout-key mt-2">

一句话定位：**fig 是画板，ax 是画纸，画什么都画在 ax 上**，`ax.plot / ax.set / ax.legend` 全是画纸的方法

</div>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/anatomy.png" alt="Anatomy of a figure：标注 Figure、Axes、x/y Axis 等组成元素" class="h-[26rem] rounded shadow" />

<div class="hebmu-source text-center">

Matplotlib development team. *Anatomy of a figure*. [matplotlib.org](https://matplotlib.org/stable/gallery/showcase/anatomy.html)

</div>

</div>

</div>

<!-- notes: 右图为官方 Anatomy of a figure（BSD）。代码 magic-move 两拍：先裸 print(type)，再点出真实 stdout（Figure / Axes 的 class 字符串）。类比板书画"画板-画纸"。强调后面所有方法都挂在ax上。-->

---
layout: default
---

# 两种接口对照：pyplot vs 面向对象（OO）

<div class="hebmu-columns">

<div>

- **写法一：pyplot 快速接口**（隐式管理"当前图"），快速探索够用

```python
plt.plot(data)
plt.title('pyplot style')
plt.show()
```

</div>

<div>

- **写法二：面向对象接口（OO）**（显式 Figure/Axes），<span v-mark.circle="{ color: '#621887' }">复杂图形、论文图必用</span>

```python
fig, ax = plt.subplots()
ax.plot(data)
ax.set(title='object-oriented style')
```

</div>

</div>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

**本课程统一用面向对象（OO）写法**：`fig, ax = plt.subplots()` 打头，多子图、精细定制、savefig 都靠它

</div>

<!-- notes: 大纲明确两种接口都要会认。pyplot接口在单图时方便，但一进入多子图就力不从心。第14讲plotly也会遇到类似的express vs graph_objects两层接口。-->

---
layout: default
---

# Jupyter 绘图的两处易错点

<v-clicks>

**易错点1：画布按 cell 结算**：每个cell结束画布清空，绘图命令要放在**同一个cell**里

```python
fig, ax = plt.subplots()     # cell 1
ax.plot(data)                # cell 2 ← 画布已清空，什么都不会出现
```

**易错点2：方法会返回对象**：输出冒出 `<matplotlib.lines.Line2D ...>` 不是报错

```python
ax.plot(data);               # 分号抑制返回值输出
```

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

作业出现"空白图"，九成是绘图命令被拆到了两个 cell，这是你以后答疑中最常见的问题

</div>

<!-- notes: 这两处易错点来自McKinney书9.1节的Tip与说明（本地镜像 resource/pydata_book_3e/site/plotting-and-visualization.md）。现场演示拆cell的空白图效果，学生印象最深。-->

---
layout: section
sectionNumber: 2
sectionTitle: '五类基础图形'
sectionTitleEn: 'Five Basic Chart Types'
---

---
layout: default
hideFrame: true
density: compact
---

# 散点图 scatter：表达 vs 生存

<div class="hebmu-columns">

<div>

```python
lung = pd.read_csv('demo_data/lung_clinical.csv')

fig, ax = plt.subplots(figsize=(5, 4))
ax.scatter(
    lung['egfr_expr'],
    lung['survival_months'],
    alpha=0.7,
    s=42,
    edgecolor='white',
)
ax.set(
    xlabel='EGFR expression',
    ylabel='Survival (months)',
    title='EGFR vs Survival (n=30)',
)
plt.show()
```

<v-clicks>

- **医学应用**：表达 vs 临床指标、PCA降维结果、两指标相关
- `alpha` 处理点重叠；`s` 控制点大小

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/scatter_egfr_survival.png" alt="EGFR 表达 vs 生存月数散点图（与左侧代码一致）" class="h-[22rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-warning mt-2" v-click>

⚠️ **图上点数 ≠ 表里行数**：`lung` 一共 30 例，可是 `egfr_expr` 缺 LC019、`survival_months` 缺 LC016。`scatter` 遇到任一侧是 NaN 就跳过、不报错，所以图上只有 **28** 个点。标题的 `n=30` 说的是整张表；要报「图上用了多少例」，先对这两列 `dropna` 再数（和第9讲同一件事）

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成（有效散点28；title 写 n=30 是全队列口径）。demo_data里egfr_expr缺LC019、survival缺LC016。corr(egfr, survival)=-0.92（2026-11-02以pandas实测）。-->

---
layout: default
hideFrame: true
density: compact
---

# 折线图 plot：两位患者的表达谱

<div class="hebmu-columns">

<div>

```python
expr = pd.read_csv(
    'demo_data/expr_matrix.csv',
    index_col='patient_id',
)
genes = list(expr.columns)  # 20个基因名

fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(
    range(len(genes)),
    expr.loc['LC001'],
    color='#1f77b4',
    marker='o',
    label='LC001',
)
ax.plot(
    range(len(genes)),
    expr.loc['LC002'],
    color='#d62728',
    marker='s',
    linestyle='--',
    label='LC002',
)
ax.legend()  # label= 只登记，legend() 才显示
plt.show()
```

<div v-click>

- **医学应用**：时间序列、剂量-反应曲线、表达动态

</div>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/plot_expr_profiles.png" alt="LC001 与 LC002 的 20 基因表达谱折线图" class="h-[22rem] rounded shadow" />

<div v-click>

- 画图例就这两步：`label=` 登记，`ax.legend()` 显示（第三节展开）

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成。表达谱=基因×TPM折线。图例要点放在图下方以免被长代码挤出视口。x用位置0..19、基因名下一步用刻度标签贴。-->

---
layout: default
hideFrame: true
density: compact
---

# 柱状图 bar：groupby 结果的图形化

<style scoped>
.bar-ylim-stack {
  position: relative;
  width: 100%;
  height: 22rem;
}
.bar-ylim-stack img {
  position: absolute;
  inset: 0;
  margin: auto;
  height: 100%;
  width: auto;
  max-width: 100%;
  border-radius: 0.35rem;
  box-shadow: 0 1px 4px rgb(0 0 0 / 12%);
}
</style>

<div class="hebmu-columns">

<div>

````md magic-move {at:2}
```python
stage_order = ['I', 'II', 'IIIA', 'IIIB', 'IV']
mean_expr = (
    lung.groupby('stage')['egfr_expr']
    .mean()
    .reindex(stage_order)
)

fig, ax = plt.subplots(figsize=(5, 4))
ax.bar(
    stage_order,
    mean_expr.values,
    color='#4c72b0',
    width=0.6,
)
ax.set(
    xlabel='Stage',
    ylabel='Mean EGFR expression',
)
plt.show()  # barh() 换成横向
```

```python
stage_order = ['I', 'II', 'IIIA', 'IIIB', 'IV']
mean_expr = (
    lung.groupby('stage')['egfr_expr']
    .mean()
    .reindex(stage_order)
)

fig, ax = plt.subplots(figsize=(5, 4))
ax.bar(
    stage_order,
    mean_expr.values,
    color='#4c72b0',
    width=0.6,
)
ax.set(
    xlabel='Stage',
    ylabel='Mean EGFR expression',
)
ax.set_ylim(2, 11)  # 抬高下限 → 柱差被放大
plt.show()
```
````

<div class="hebmu-callout hebmu-callout-key mt-2">

第10讲的 `groupby` 直接喂给 `ax.bar`：先算再画

</div>

</div>

<div class="flex flex-col items-center">

<div class="bar-ylim-stack">
  <img
    src="/matplotlib/bar_stage_mean_egfr.png"
    alt="各分期平均 EGFR：y 从 0 起（默认）"
    v-click.hide="2"
  />
  <img
    src="/matplotlib/bar_stage_mean_egfr_ylim.png"
    alt="同一数据但 set_ylim(2, 11)：差距被夸大"
    v-click="2"
  />
</div>

<div class="hebmu-callout hebmu-callout-warning mt-2" v-click="1">

☆ 默认 y 从 **0** 起。若用 `set_ylim(2, 11)` 抬高下限，柱差会被夸大；截断坐标轴 = 可视化伦理问题

</div>

</div>

</div>

<!-- notes: 第1击：伦理 callout。第2击：magic-move 写入 set_ylim(2,11)，右图叠换成截断版（同拍覆盖）。均值 I 3.09→IV 10.04。-->

---
layout: default
hideFrame: true
density: compact
---

# 直方图 hist：bins 决定"长相"

<div class="hebmu-columns">

<div>

```python
age = lung['age'].dropna()

fig, axes = plt.subplots(
    1, 2, figsize=(9, 3.5), sharey=True,
)
axes[0].hist(
    age,
    bins=5,
    color='#4c72b0',
    edgecolor='white',
)
axes[0].set(
    title='bins=5（粗）',
    xlabel='Age',
)
axes[1].hist(
    age,
    bins=15,
    color='#55a868',
    edgecolor='white',
)
axes[1].set(
    title='bins=15（细）',
    xlabel='Age',
)
plt.show()
```

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/hist_age_bins.png" alt="年龄直方图 bins=5 与 bins=15 对照" class="h-[20rem] rounded shadow" />

<div v-click>

- `density=True` 换成频率密度；`edgecolor` 让柱界清晰

</div>

<div class="hebmu-callout hebmu-callout-warning mt-2" v-click>

☆ 同一份数据，bins 粗细给人的**分布印象完全不同**。R 对照：`hist(age, breaks=...)`；第3讲讲过：**选 bins 要说明理由**（和上一页截断 y 轴同类：图可以误导）

</div>

</div>

</div>

<!-- notes: 第1击 density/edgecolor；第2击 bins 伦理 callout（与 bar 的 set_ylim 呼应）。年龄46–78；1x2 预演 subplots。-->

---
layout: default
hideFrame: true
density: compact
---

# 箱线图 boxplot：分组比较

<div class="hebmu-columns">

<div>

```python
stage_order = ['I', 'II', 'IIIA', 'IIIB', 'IV']
# 先按分组切数据：一列一组，装进 list
groups = [
    lung.loc[lung['stage'] == s, 'egfr_expr'].dropna()
    for s in stage_order
]

fig, ax = plt.subplots(figsize=(5, 4))
ax.boxplot(groups, tick_labels=stage_order)
ax.set(
    xlabel='Stage',
    ylabel='EGFR expression',
    title='EGFR expression by stage',
)
plt.show()
```

<v-clicks>

- `boxplot` 吃 **"一列一组"的数组列表**，配 `tick_labels` 标组名
- R 对照：`boxplot(egfr_expr ~ stage, data=lung)` 公式接口一步到位

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/boxplot_egfr_by_stage.png" alt="各分期 EGFR 表达箱线图" class="h-[22rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-warning mt-2" v-click>

⚠️ matplotlib 版本注意：3.9 起参数 `labels` 更名为 `tick_labels`

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成。"先切组再交图"是命令式典型模式。SEABORN 版下一讲可用单行调用完成。tick_labels 改名可现场演示。-->

---
layout: default
---

# R ↔ matplotlib 五图对照

| 图形 | R base | ggplot2 | matplotlib（OO） |
|------|--------|---------|-----------------|
| 散点 | `plot(x, y)` | `geom_point()` | `ax.scatter(x, y)` |
| 折线 | `lines(x, y)` / `plot(type='l')` | `geom_line()` | `ax.plot(x, y)` |
| 柱形 | `barplot(h)` | `geom_col()` | `ax.bar(x, h)` |
| 直方 | `hist(x, breaks=)` | `geom_histogram(bins=)` | `ax.hist(x, bins=)` |
| 箱线 | `boxplot(y ~ g)` | `geom_boxplot()` | `ax.boxplot(list)` |

<div class="hebmu-callout hebmu-callout-key mt-3">

**迁移成本最低的一讲**：五类图形你在前 8 讲全部画过 —— 换的只是"声明式 → 命令式"的表达方式

</div>

<!-- notes: 这页可当"安心页"：语法新，概念全是旧的。ggplot2列帮学生在两套R经验之间架桥。下一模块把这些图"变好看"。-->

---
layout: break
breakMinutes: 10
---

休息后继续：颜色、坐标轴、图例、注释与多子图保存

---
layout: section
sectionNumber: 3
sectionTitle: '图形定制'
sectionTitleEn: 'Colors, Ticks & Legends'
---

---
layout: default
hideFrame: true
density: compact
---

# 线型与标记：linestyle / marker

```python
ax.plot(
    x, y,
    color='#1f77b4',   # 颜色 → 下一页
    linestyle='--',
    marker='o',
    alpha=0.8,         # 透明度 0–1
)
```

<div class="hebmu-columns mt-2">

<div>

| `linestyle` | 含义 |
|-------------|------|
| `'-'` / `'solid'` | 实线 |
| `'--'` / `'dashed'` | 虚线 |
| `'-.'` / `'dashdot'` | 点划线 |
| `':'` / `'dotted'` | 点线 |
| `'None'` | 无线（只画点） |

</div>

<div>

| `marker` | 形状 |
|----------|------|
| `'o'` | 圆 |
| `'s'` | 方 |
| `'^'` / `'v'` | 上 / 下三角 |
| `'D'` | 菱形 |
| `'+'` / `'x'` | 加号 / × |
| `'*'` | 星 |

</div>

</div>

<div class="hebmu-callout hebmu-callout-key mt-2" v-click>

短码 `'--'`、`'o'` 是文档与社区的惯用写法；`'dashed'` 与 `'--'` 等价

</div>

<!-- notes: linestyle 有长名别名；marker 以单字符码为主（无 marker='circle'）。alpha 一带而过。颜色整页下一页展开。-->

---
layout: default
hideFrame: true
density: compact
---

# 颜色三种给法：名字、十六进制、RGB

- **颜色名**：`'steelblue'`、`'C0'`（Matplotlib 默认色序）
- **十六进制**：`'#1f77b4'` → `#` + `RRGGBB`（两位一通道，`00`=无，`FF`=满）
- **RGB 元组**：`(r, g, b)`，Matplotlib 里各通道常用 **0–1**；图上常见的 0–255 要先 `/255`。看左图：R∩G→黄、G∩B→青、R∩B→品红，三色交→白（屏幕加色）

<div class="hebmu-columns mt-2">

<div class="flex flex-col items-center">

<img src="/matplotlib/rgb_additive_venn.png" alt="RGB 加色 Venn：红绿蓝三圈相交得黄、青、品红与白" class="h-[14rem] rounded shadow" />

<div class="hebmu-source text-center">

RGB 加色：MathsIsFun, [*Hexadecimal Colors*](https://www.mathsisfun.com/hexadecimal-decimal-colors.html)

</div>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/hex_colour_chart.png" alt="十六进制颜色条：#RRGGBB 色板" class="h-[12rem] rounded shadow" />

<div class="hebmu-source text-center">

Hex：SchoolCoders, [*Computer colour*](https://schoolcoders.com/data-representation/images/colour/)

</div>

</div>

</div>

<div class="hebmu-callout hebmu-callout-key mt-2" v-click>

生信惯例：分组配色固定下来（如 IV 期=红）全文一致。**颜色一致，图集才好读**。下一页：按分期给散点着色

</div>

<!-- notes: #1f77b4/#d62728 是 seaborn 默认色板开源色值，第12讲再汇合。RGB 与 Hex 是同一套三通道的两种写法。MathsIsFun 另有 #RRGGBB 换算说明可作课后阅读。-->

---
layout: default
hideFrame: true
density: compact
---

# 坐标轴定制：刻度、旋转与批量设置

<div class="hebmu-columns">

<div>

```python {*|9-18}
fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(
    range(len(genes)),
    expr.loc['LC001'],
    color='#1f77b4',
    marker='o',
)

ax.set_xticks(range(len(genes)))  # 刻度放哪
ax.set_xticklabels(
    genes, rotation=90, fontsize=8,
)  # 贴什么字

ax.set(
    xlabel='Gene',
    ylabel='TPM',
    title='LC001 表达谱（20基因）',
)  # 批量设置
plt.show()
```

<v-clicks at="2">

- 20 个基因名横排必重叠，**旋转刻度**（常取 90° 或 45°）是生信图面的常用动作
- `ax.set(xlabel=, ylabel=, title=)` 一次设齐（三个 `set_xxx` 一次完成）

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/xticks_lc001_profile.png" alt="LC001 表达谱：基因名旋转 90° 刻度标签" class="h-[22rem] rounded shadow" />

<div v-click="4">

- `set_xlim` / `set_ylim` 控范围；R：`theme(axis.text.x = element_text(angle = 90))`

</div>

</div>

</div>

<!-- notes: 第1击：line highlighting 聚焦 set_xticks / set_xticklabels / ax.set（其余行变暗）。第2–3击：左侧要点。第4击：右侧 xlim/ylim + R 对照。右图由本页完整代码生成。中文标题需 CJK 字体；Windows 答疑给 rcParams 即可。-->

---
layout: default
hideFrame: true
density: compact
---

# 图例：label + ax.legend()

<style scoped>
.slidev-code {
  font-size: 14px;
}
</style>

<div class="hebmu-columns">

<div>

```python {*|7-13}
stage_colors = {
    'I': '#55a868', 'II': '#4c72b0', 'IIIA': '#ccb974',
    'IIIB': '#e8902a', 'IV': '#c44e52',
}

fig, ax = plt.subplots(figsize=(5.5, 4))
for s in stage_order:                # 每组画一次，登记 label
    sub = lung[lung['stage'] == s]
    ax.scatter(
        sub['egfr_expr'], sub['survival_months'],
        color=stage_colors[s], label=s, alpha=0.8,
    )
ax.legend(title='Stage', loc='upper right')
ax.set(
    xlabel='EGFR expression',
    ylabel='Survival (months)',
    title='EGFR vs Survival, colored by stage',
)
plt.show()
```

<v-clicks at="2">

- `label=` 只是把标签**登记**给元素，`ax.legend()` 才真正画出来
- `loc='best'` 自动避让；常用 `'upper right'` / `'upper left'`

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/legend_egfr_survival_by_stage.png" alt="EGFR vs Survival：按分期着色并显示图例" class="h-[22rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-2" v-click="4">

对比记忆：ggplot2 的 `aes(color=stage)` 单行即可自动分组+图例；matplotlib 要**自己循环+自己legend** —— 命令式的代价，下一讲 seaborn 会在这方面进行改进

</div>

</div>

</div>

<!-- notes: 第1击：line highlighting 聚焦 for 循环 + label= + ax.legend()。第2–3击：左侧要点。第4击：右侧 ggplot2 对照。右图由本页代码生成。-->
---
layout: default
hideFrame: true
density: compact
---

# 注释 annotate：把关键点标出来

<div class="hebmu-columns">

<div>

```python {*|7-14}
fig, ax = plt.subplots(figsize=(5.5, 4))
ax.scatter(
    lung['egfr_expr'], lung['survival_months'],
    alpha=0.7, s=42, edgecolor='white',
)

top = lung.loc[lung['egfr_expr'].idxmax()]  # EGFR最高的患者
ax.annotate(
    f"{top['patient_id']} (EGFR={top['egfr_expr']})",
    xy=(top['egfr_expr'], top['survival_months']),  # 箭头指向
    xytext=(top['egfr_expr'] - 1.5,
            top['survival_months'] + 6),            # 文字位置
    arrowprops=dict(arrowstyle='->', color='black'),
)
ax.set(
    xlabel='EGFR expression',
    ylabel='Survival (months)',
    title='Annotate EGFR-max patient',
)
plt.show()
```

<v-clicks at="2">

- **生信日常**：火山图标关键基因、生存曲线标截尾、热图标异常样本 —— 都是 `annotate`
- `xy` 箭头指向数据点，`xytext` 文字落点，箭头样式在 `arrowprops`

</v-clicks>
</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/annotate_egfr_top_patient.png" alt="annotate 标出 EGFR 最高患者 LC029" class="h-[22rem] rounded shadow" />

</div>

</div>

<!-- notes: 第1击：line highlighting 聚焦 idxmax + ax.annotate。第2–3击：左侧要点。右图由本页代码生成。作业3就是这个动作的独立练习。现场把LC029标出来（EGFR最高11.27、生存4.7个月——"高表达=预后差"，与corr=-0.92呼应）。-->

---
layout: section
sectionNumber: 4
sectionTitle: '多子图与保存'
sectionTitleEn: 'Subplots & Saving'
---

---
layout: default
hideFrame: true
density: compact
---

# subplots：一次摆好几张画纸

<div class="hebmu-columns">

<div>

```python {*|1,3-6}
fig, axes = plt.subplots(2, 2, figsize=(10, 8))

axes[0, 0].scatter(lung['egfr_expr'], lung['survival_months'])
axes[0, 1].hist(lung['age'].dropna(), bins=10)
axes[1, 0].bar(stage_order, mean_expr.values)
axes[1, 1].boxplot(groups, tick_labels=stage_order)

fig.suptitle('lung_clinical.csv 一览 (n=30)')
fig.tight_layout()          # 自动防重叠
plt.show()
```

<v-clicks at="2">

- `axes` 是**二维数组**：`axes[行, 列]` 定位画纸（又是 0-based！）
- `sharex/sharey` 共享坐标轴；`figsize` 控制画布大小

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/matplotlib/subplots_lung_overview.png" alt="2×2 子图：散点、直方、柱状、箱线一览" class="h-[22rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-2" v-click="4">

R 对照：`par(mfrow=c(2,2))` 手动切屏；ggplot `facet_wrap` 自动分面 —— matplotlib 介于两者之间：**格子自己摆，内容自己填**

</div>

</div>

</div>

<!-- notes: 第1击：line highlighting 聚焦 subplots(2,2) 与四格 axes[r,c]。第2–3击：左侧要点。第4击：右侧 R 对照。右图由本页代码生成。作业1就是它的变体。-->

---
layout: default
---

# savefig：从画布到文件

```python
fig.savefig('fig11_overview.png', dpi=300, bbox_inches='tight')
fig.savefig('fig11_overview.pdf')       # 矢量 —— 投稿首选
```

<v-clicks>

- **格式由扩展名推断**：`.png` 位图 / `.pdf` `.svg` 矢量
- `dpi=300`：位图分辨率，期刊常规要求；`bbox_inches='tight'` 裁掉空白边

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

⚠️ **在 `plt.show()` 之前调用** —— show 之后画布可能已清空

</div>

<div class="hebmu-callout hebmu-callout-procedure mt-3" v-click>

如何选择？**预览用 PNG (dpi=300)，投稿用 PDF/SVG 矢量，幻灯片用高分辨率 PNG**

</div>

<div class="hebmu-callout hebmu-callout-key mt-2" v-click>

R 对照：`ggsave("f.pdf", width=, height=)`

</div>

<!-- notes: 课程思政落实：可重复、可发表的高质量图形是科学交流的责任。学生作业一律dpi=300交付。McKinney书9.1节Saving Plots to File小节为预习呼应（Table 9.2）。show顺序口径（答疑用）：对象式 fig.savefig() 在 plt.show() 之后通常仍有效；易出错的是 pyplot 式 plt.savefig()（"当前图"可能已切换）。课程统一规程"先存后 show"，小测④答案不变。-->

---
layout: section
sectionNumber: 5
sectionTitle: '总结与作业'
sectionTitleEn: 'Summary & Assignment'
---

---
layout: default
---

# 课堂小测（快问快答）

<v-clicks>

1. 热身题（Think Python ch3）：定义函数时，括号里的变量叫什么？调用时给的值又叫什么？

2. 热身题（Think Python ch4）：下面这个函数错在哪？

   ```python
   def square(length):
       for i in range(4):
           forward(50)
           left(90)
   ```

3. `fig, axes = plt.subplots(2, 2)`，`axes[1, 0]` 是第几行第几列的画纸？

4. `savefig` 应该在 `plt.show()` **之前**还是之后？为什么？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-4" v-click>

答案：① 定义处=**parameters（形参）**，调用处=**arguments（实参）**　② `length` 从未被使用：语义错误——不导入 turtle 直接运行会报 `NameError`；已导入时**不报错但结果错**　③ 第**2**行第**1**列（0-based）　④ **之前**：show 之后画布可能已清空

</div>

<!-- notes: ①②为ThinkPythonSolutions题库热身题（assessments/quiz_bank/warmups_ch09-ch16.md 第11讲，MIT），检验函数概念留存；③④为本讲新知自检。①找学生口答，③上黑板写，观察0-based是否已内化。-->

---
layout: default
density: compact
---

# ggplot2 ↔ matplotlib 速查表

| 任务 | ggplot2（R） | matplotlib（Python，OO） |
|------|------|------|
| 建图 | `ggplot(df, aes(x, y))` | `fig, ax = plt.subplots()` |
| 散点 | `geom_point()` | `ax.scatter(x, y)` |
| 折线 | `geom_line()` | `ax.plot(x, y)` |
| 柱形 | `geom_col()` | `ax.bar(x, h)` |
| 直方 | `geom_histogram(bins=30)` | `ax.hist(x, bins=30)` |
| 箱线 | `geom_boxplot()` | `ax.boxplot(list)` |
| 分组配色/图例 | `aes(color=g)` 自动 | 循环着色 + `label=` + `legend()` |
| 分面 | `facet_wrap(~g)` | `plt.subplots(r, c)` 手动 |
| 标题/轴标签 | `labs(x=, y=, title=)` | `ax.set(xlabel=, ylabel=, title=)` |
| x 轴文字旋转 | `theme(axis.text.x=element_text(angle=90))` | `set_xticklabels(rotation=90)` |
| 保存 | `ggsave("f.pdf", w, h)` | `fig.savefig("f.pdf", dpi=300)` |

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**前 8 讲的绘图语汇 + Figure/Axes 对象体系 + 五类基础图形 + savefig 三板斧 = Python 绘图入门**

</div>

<v-clicks>

1. **接口**：统一 `fig, ax = plt.subplots()` 面向对象写法
2. **五图**：scatter / plot / bar / hist / boxplot —— 全部"算好再画"
3. **定制**：颜色标记图例 + 刻度旋转 + annotate，四类常用定制
4. **输出**：subplots 排版 → savefig(dpi=300)，完整流程到发表

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-4" v-click>

后续铺垫：今天手动循环着色 + 手动 legend 的写法较繁琐，**下一讲 Seaborn 单行 `hue=` 即可解决**

</div>

---
layout: default
---

# 课后作业（11-26 交）

<div class="text-sm">

1. **四图一版**：用 `lung_clinical.csv` 画 ① 散点（EGFR vs Survival）② 直方（age，bins=10）③ 柱状（各分期平均 EGFR，groupby 先算）④ 箱线（各分期 EGFR）—— 用 `subplots(2,2)` 排成一张，`fig.savefig('hw11_overview.png', dpi=300)` 提交

2. **表达谱折线**：用 `expr_matrix.csv` 任选 2 位患者，画 20 基因表达谱（折线+marker+图例+基因名旋转 90°），单独存一张 PNG

3. **注释实战**：在第 1 题的散点子图上，`annotate` 标出**生存时间最长**的患者 ID（提示：先 `dropna` 再 `idxmax`）

4. **R→Python 翻译**（ggplot2 → matplotlib OO）：

</div>

```r
ggplot(lung, aes(x = stage, y = egfr_expr, fill = stage)) +
  geom_boxplot() +
  labs(x = "分期", y = "EGFR表达", title = "各分期EGFR表达比较")
```

提示：按分期给箱体着色需要 `patch_artist=True`，本讲没有讲。着色可以省略；学有余力可以自学完成。

<!-- notes: 交作业=两张PNG+一个notebook/ipynb或py脚本。选做（不计分）：给散点加按分期着色+图例，提前体验seaborn动机。-->

---
layout: default
---

# 下一讲

```mermaid
flowchart LR
    A["第9-10讲\nPandas"] --> B["第11讲\nMatplotlib基础"]
    B --> C["第12讲\nSeaborn统计绘图"]
    C --> D["第13-14讲\n聚类热图/Plotly"]
    D --> E["第15-16讲\n序列绘图/报告"]
```

**第12讲 Seaborn统计绘图** · 2026-11-26（周四 6–7节）

- `hue=` 单行完成分组配色 + 图例（今天循环五次的痛，单行解决）
- 分布图 / 分类图 / 回归图 / 热图；FacetGrid 分面
- 本讲的手工 matplotlib 是 Seaborn 精细定制的备用路径

<div class="hebmu-callout hebmu-callout-procedure mt-3">

预习：[McKinney《Python for Data Analysis》3e](https://wesmckinney.com/book/plotting-and-visualization/) 第9章 §9.2（Plotting with pandas and seaborn）；浏览 [seaborn 官方画廊](https://seaborn.pydata.org/examples/index.html) 挑一张你最想复现的图。思考：ggplot2 的 `aes(color=stage)`，在 seaborn 里对应哪个参数？

</div>

<!-- notes: 预习材料对应本地镜像 resource/pydata_book_3e/site/plotting-and-visualization.md 的 §9.2（教师侧）。思考题答案hue——第12讲开讲即讲解。-->

---
layout: end
endMessage: '谢谢聆听'
endMessageEn: 'Thank You'
---
