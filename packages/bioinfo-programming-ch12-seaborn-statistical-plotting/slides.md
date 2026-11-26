---
theme: hebmu
title: 第十二讲 Seaborn统计绘图
info: |
  生物信息学应用语言课程 — 第十二讲
  Seaborn统计绘图 (Statistical Plotting with Seaborn)
  河北医科大学 · 生物信息学专业
layout: cover
coverAuthor: '董立龙'
coverDate: '2026-11-26'
courseName: '生物信息学应用语言'
courseNameEn: 'The Languages in Bioinformatics'
sessionNumber: 12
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
exportFilename: ch12-seaborn-statistical-plotting
---

# 第十二讲 Seaborn统计绘图
## Statistical Plotting with Seaborn

---
layout: default
---

# 本讲学习目标 Learning Objectives

**Knowledge**
- 复述 seaborn 与 matplotlib 的关系：基于 matplotlib 的**统计绘图层**
- 归纳四大图类：分布（histplot/kdeplot）、关系（regplot）、分类（boxplot/violinplot）、矩阵（heatmap）
- 解释 `hue` 语义映射与 FacetGrid 分面（`col`/`row`）的作用

**Ability**
- 用 `hue=` 一行完成分组配色+图例（替代上一讲的循环）
- 用 `regplot` 画出带 95% 置信区间的回归线并正确解读 CI
- 用 `df.corr()` + `heatmap` 绘制相关性热图；用 `catplot(kind=, col=)` 分面

**Thinking**
- ☆ 统计不确定性可视化：误差线、置信区间传达"结论有多稳"
- 声明式的回归：从 matplotlib 的"怎么画"回到 ggplot2 式的"要什么"

<!-- notes: 前测（举手调查）：预习画廊挑好想复现的图的？记得ch11循环着色写了几行的？知道ggplot2里aes(color=)的举手。引用第11讲作业1的散点图作开场素材。-->

---
layout: table-of-contents
contentTitle: '目录 | Contents'
contentItems:
  - 从matplotlib到seaborn：hue 语义映射
  - 分布可视化：histplot / kdeplot / pairplot
  - 关系可视化：regplot与置信区间
  - 分类可视化：boxplot / violinplot / catplot
  - 矩阵热图与分面系统
  - 总结、小测与作业
---

<!-- notes: 六个模块。主线一句话：上一讲手动干的活，seaborn帮你干了，但统计图的"统计"二字（CI、估计）是它真正的新增价值。-->

---
layout: section
sectionNumber: 1
sectionTitle: '从matplotlib到seaborn'
sectionTitleEn: 'From matplotlib to seaborn'
---

---
layout: default
---

# seaborn是什么：matplotlib上的统计图层

```python
import seaborn as sns   # 行业惯例别名
```

<v-clicks>

- 基于 matplotlib 的**高级统计绘图库**，画出来还是 matplotlib 的 Figure/Axes
- 四大核心优势：简洁 API、**美观默认样式**、Pandas 无缝集成、**内置统计估计**

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

探索性分析优先选取 seaborn，如果想精细定制就使用 matplotlib，最好的方法是**两条腿走路**

</div>

<!-- notes: 定位类比：matplotlib≈base R绘图系统，seaborn≈ggplot2。R对照一条线讲透。McKinney书§9.2：matplotlib较底层，seaborn简化常见统计图（本地镜像§9.2开头）。-->

---
layout: default
hideFrame: true
density: compact
---

# hue= 一行完成分组配色 + 图例

<div class="hebmu-columns">

<div>

```python
# 上一讲（matplotlib）：循环5次、手动label、
# 手动legend：约5行
for s in stage_order:
    sub = lung[lung['stage'] == s]
    ax.scatter(sub['egfr_expr'],
               sub['survival_months'],
               color=stage_colors[s], label=s)
```

```python
# 本讲（seaborn）：一行，声明"按stage变色"
sns.scatterplot(data=lung, x='egfr_expr',
                y='survival_months',
                hue='stage', alpha=0.8)
```

<v-clicks>

- `hue` ≈ ggplot2 的 `aes(color=)`：**把列名映射给颜色**，分组/图例自动完成
- 还可加 `hue_order=stage_order` 控制分组顺序；`palette=` 换色板

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/hue_scatter_stage.png" alt="EGFR 表达 vs 生存月数散点图，按 stage 分期着色（与左侧 seaborn 代码一致）" class="w-full h-[26rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

第11讲预告留下的思考题正式解答：R的 `aes(color=stage)`，Python 里对应的参数叫 **`hue`**

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成（hue 不传 hue_order 时图例按数据出现顺序，IIIB 打头）。这是全讲最点题的一页。现场并排跑两个版本，秒表都不用，代码行数自己说话。hue_order强调一下：本数据默认字母序恰好等于分期顺序（I<II<IIIA<IIIB<IV），这是巧合，换成 T1/T2 或"1期/2期"这类命名就会乱序；分组有自然顺序时，hue_order 是保险带。-->

---
layout: default
hideFrame: true
density: compact
---

# 数据准备：seaborn 需要长格式输入

<style scoped>
/* Compact remind of ch10 melt pd-diagram (same 2×3 mini numbers) */
.hebmu-pd { gap: 1.1rem; margin: 0.3rem 0 0.25rem; }
.hebmu-pd-col { gap: 0.25rem; }
.slidev-layout .hebmu-pd-frame {
  gap: 0.16rem 0.18rem;
  font-size: 14px;
}
.slidev-layout .hebmu-pd-idx,
.slidev-layout .hebmu-pd-head,
.slidev-layout .hebmu-pd-cell {
  border-radius: 4px;
  min-height: 1.45rem;
  padding: 0 0.22rem;
}
.slidev-layout .hebmu-pd-frame.is-wide { grid-template-columns: 1.6rem repeat(4, minmax(3.4rem, 1fr)); }
.slidev-layout .hebmu-pd-frame.is-long { grid-template-columns: 1.6rem minmax(4.2rem, 1fr) minmax(3.2rem, 1fr) minmax(3.6rem, 1fr); }
.slidev-layout .hebmu-pd-tag { font-size: 15px; }
.slidev-layout .hebmu-pd-hint { font-size: 13px; }
.slidev-layout .hebmu-pd-arrow { font-size: 1.8rem; padding-top: 1.2rem; }
</style>

```python
# pandas 已在第9–11讲导入；expr / genes 沿用此前环境
# 宽矩阵 → melt 转长（第10讲同样的一套操作；示意用 2×3，实战 28×20）
long = expr.melt(id_vars='patient_id', value_vars=genes,
                 var_name='gene', value_name='tpm')
long.shape        # (560, 3)：28样本 × 20基因
```

<div class="hebmu-pd">

<div class="hebmu-pd-col">
  <div class="hebmu-pd-tag">宽表 · 2样本×3基因</div>
  <div class="hebmu-pd-frame is-wide" aria-label="wide mini remind">
    <div></div><div class="hebmu-pd-head">patient_id</div><div class="hebmu-pd-head">EGFR</div><div class="hebmu-pd-head">KRAS</div><div class="hebmu-pd-head">TP53</div>
    <div class="hebmu-pd-idx">0</div><div class="hebmu-pd-cell">LC001</div><div class="hebmu-pd-cell">117.93</div><div class="hebmu-pd-cell">4.84</div><div class="hebmu-pd-cell">16.09</div>
    <div class="hebmu-pd-idx">1</div><div class="hebmu-pd-cell">LC002</div><div class="hebmu-pd-cell">22.89</div><div class="hebmu-pd-cell">15.81</div><div class="hebmu-pd-cell">46.02</div>
  </div>
</div>

<div class="hebmu-pd-arrow" aria-hidden="true">→</div>

<div class="hebmu-pd-col">
  <div class="hebmu-pd-tag">长表 · 6行 = 2×3</div>
  <div class="hebmu-pd-frame is-long" aria-label="long after melt remind">
    <div></div><div class="hebmu-pd-head">patient_id</div><div class="hebmu-pd-head">gene</div><div class="hebmu-pd-head">tpm</div>
    <div class="hebmu-pd-idx">0</div><div class="hebmu-pd-cell">LC001</div><div class="hebmu-pd-cell">EGFR</div><div class="hebmu-pd-cell">117.93</div>
    <div class="hebmu-pd-idx">1</div><div class="hebmu-pd-cell">LC002</div><div class="hebmu-pd-cell">EGFR</div><div class="hebmu-pd-cell">22.89</div>
    <div class="hebmu-pd-idx">2</div><div class="hebmu-pd-cell">LC001</div><div class="hebmu-pd-cell">KRAS</div><div class="hebmu-pd-cell">4.84</div>
    <div class="hebmu-pd-idx">3</div><div class="hebmu-pd-cell">LC002</div><div class="hebmu-pd-cell">KRAS</div><div class="hebmu-pd-cell">15.81</div>
    <div class="hebmu-pd-idx">4</div><div class="hebmu-pd-cell">LC001</div><div class="hebmu-pd-cell">TP53</div><div class="hebmu-pd-cell">16.09</div>
    <div class="hebmu-pd-idx">5</div><div class="hebmu-pd-cell">LC002</div><div class="hebmu-pd-cell">TP53</div><div class="hebmu-pd-cell">46.02</div>
  </div>
  <div class="hebmu-pd-hint">本讲实战：28×20 → 560 行（同一动作）</div>
</div>

</div>

<v-clicks>

- **seaborn 要求长格式（tidy data）**：每行一个观测，每列一个变量
- 因此它的 `data=` 以 DataFrame + 列名为输入；`hue=` / `col=` 都要求**变量在列上**

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-2" v-click>

口诀：**宽表给人看，长表给 seaborn 画**。需要灵活使用数据转换操作 `melt` 和 `pivot`（第10讲讲过，这里再提醒一次）

</div>

<!-- notes: 并排 pd-diagram 与第10讲 melt 页同一套 2×3 数（LC001/LC002 × EGFR/KRAS/TP53），唤醒视觉记忆；代码仍是整张 expr melt。实测expr_matrix.csv: 28样本x20基因，melt后560行0缺失。第三次见面。-->

---
layout: default
hideFrame: true
density: compact
---

# pandas .plot()：DataFrame 自带的快速通道

<div class="hebmu-columns">

<div>

```python
# Series.plot
lung['egfr_expr'].plot(kind='hist', bins=15)
# DataFrame.plot（by=/column= 分组能力有限）
lung.plot(kind='box', by='stage',
          column='egfr_expr')
```

- `kind` 变量可选：`line / bar / barh / hist / kde / density / box / scatter / pie / area`

</div>

<div class="flex flex-col items-center gap-2">

<img src="/seaborn/pandas_plot_series_hist.png" alt="Series.plot 直方图：EGFR 表达频数分布（与左侧代码一致）" class="h-[9rem] rounded shadow" />
<img src="/seaborn/pandas_plot_df_box.png" alt="DataFrame.plot 箱线图：按 stage 分组的 EGFR（与左侧代码一致）" class="h-[9rem] rounded shadow" />

</div>

</div>

| 工具 | 擅长 | 怎么选 |
|------|------|--------|
| pandas `.plot()` | 一行速览；`by=`/`column=` 分组弱 | 打开表随手看分布 |
| matplotlib | 精修、任意布局 | 改标题/刻度、出刊图 |
| **seaborn**（本讲） | **分组、统计估计、默认好看** | 探索分析优先；要分组+统计估计时选它 |

<!-- notes: 右图上下：Series hist + DataFrame box(by=stage)。下方选型表收口三条腿：pandas速览 / matplotlib精修 / seaborn本讲主角。by=局限写进表的 pandas 行，不再单独 warning。1分钟带过。-->

---
layout: section
sectionNumber: 2
sectionTitle: '分布可视化'
sectionTitleEn: 'Distributions'
---

---
layout: default
hideFrame: true
density: compact
---

# histplot / kdeplot：分布与密度

<div class="hebmu-columns">

<div>

```python
fig, axes = plt.subplots(2, 1, figsize=(5.5, 5.5))
sns.histplot(data=lung, x='egfr_expr',
             binwidth=0.6, ax=axes[0])
sns.kdeplot(data=lung, x='egfr_expr', hue='stage',
            fill=True, alpha=0.3, bw_adjust=1,
            ax=axes[1])
```

<v-clicks>

- `histplot` ≈ `ax.hist` + 自动图例；`binwidth=` 控制柱宽（也可用 `bins=` 定柱数）
- `kdeplot` ≈ R `geom_density`；`bw_adjust=` 控制带宽：**小=贴数据、大=更平滑**（类比 `binwidth`）
- 实测 EGFR 范围 2.14–11.27；分期晚→分布右移，KDE 曲线自己讲故事

</v-clicks>

</div>

<div class="flex flex-col items-stretch gap-2 w-full">

<img src="/seaborn/hist_egfr.png" alt="sns.histplot：EGFR 表达直方图（与左侧代码一致）" class="w-full h-[15rem] object-contain rounded shadow bg-white" />
<img src="/seaborn/kde_egfr_stage.png" alt="sns.kdeplot：按 stage 着色的 EGFR 密度曲线（与左侧代码一致）" class="w-full h-[15rem] object-contain rounded shadow bg-white" />

<div class="hebmu-callout hebmu-callout-warning mt-1 text-sm" v-click>

⚠️ KDE 是**估计出的曲线**，不是数据本身：带宽选择影响形状，报告时注明参数

</div>

</div>

</div>

<!-- notes: 右图上下：上=histplot(binwidth=0.6)，下=kdeplot(bw_adjust=1)。与R半程第3/4讲的density曲线完全同概念。n=30的KDE容易过拟合形状，现场可改 bw_adjust=0.5/2 对比。seaborn函数与matplotlib混用：ax=参数把图画进现有Axes：两条腿走路的第一课。-->

---
layout: default
hideFrame: true
density: compact
---

# jointplot：散点 + 边缘分布

<div class="hebmu-columns">

<div>

```python
# kind: 'scatter'/'reg'/'kde'/'hex'
d = lung.dropna(subset=['egfr_expr',
                        'survival_months'])
sns.jointplot(data=d, x='egfr_expr',
              y='survival_months', kind='reg')
```

<v-clicks>

- 主图 + 上/右边缘直方图（或密度），一图三信息
- **医学应用**：两连续变量的相关强度 + 各自分布形态（EGFR 2.14–11.27，生存 2.9–60.1 个月）
- 返回 JointGrid，也支持 `plot_joint`/`plot_marginals` 精修

</v-clicks>

<div v-click>

```python
# 手动路径：同一 JointGrid，分步画（非 jointplot 的参数）
g = sns.JointGrid(data=d, x='egfr_expr',
                  y='survival_months')
g.plot_joint(sns.regplot)          # JointGrid 的方法
g.plot_marginals(sns.histplot)     # JointGrid 的方法
# 日常精修更多走：g.ax_joint / g.ax_marg_x / g.ax_marg_y
```

</div>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/jointplot_egfr_survival.png" alt="EGFR vs 生存回归主图加边缘直方图（与左侧代码一致）" class="w-full h-[26rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3">

回归+边际分布一起看，corr = −0.92 的"形状感"比一个数字直观得多

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成（n=28有效样本）。jointplot是独立figure级函数（不走ax=），说明seaborn函数分两级：axes级（ax=可进子图）与figure级（自己建图）。-->

---
layout: default
hideFrame: true
density: compact
---

# pairplot：多变量关系全景

<div class="hebmu-columns">

<div>

```python
vars4 = ['age', 'egfr_expr',
         'pd_l1_tps', 'survival_months']
sns.pairplot(lung[vars4].dropna())
```

<v-clicks>

- 对角线=各变量分布，非对角=两两散点，**4×4=16 个子图一页看完**
- 实测亮点：`egfr_expr ↔ pd_l1_tps` r = **0.96**，高度共线，选变量时二选一
- `hue='stage'` 可加分组；变量多时**先筛选关键变量**（16格已到可读上限）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

**为什么对角线是直方图？** 变量对自身的散点落在 `y = x` 上，没有信息量；pairplot 改用该格展示**单变量分布**（默认 hist；`diag_kind='kde'` 可换）

</div>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/pairplot_four_vars.png" alt="age、EGFR、PD-L1、生存月数四变量 4×4 矩阵散点图（与左侧代码一致）" class="w-full h-[26rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

☆ 相关 ≠ 因果：egfr 与 pd_l1 同升同降，可能都受同一驱动突变(driver mutation)影响，需生物学验证

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成。课程思政点（大纲第13讲相关性≠因果，此处首次铺垫）。实测corr矩阵：age-egfr 0.78, age-pdl1 0.79, egfr-pdl1 0.96, egfr-surv -0.92, pdl1-surv -0.95, age-surv -0.87。下节热图页会再回到这张矩阵。-->

---
layout: section
sectionNumber: 3
sectionTitle: '关系可视化'
sectionTitleEn: 'Relations & Regression'
---

---
layout: default
hideFrame: true
density: compact
---

# regplot：回归线 + 95% 置信区间

<div class="hebmu-columns">

<div>

```python
sns.regplot(data=d, x='egfr_expr',
            y='survival_months',
            scatter_kws={'alpha': 0.7},
            line_kws={'color': '#c44e52'})
```

实测（28例完整样本，scipy）：

| 统计量 | 值 |
|---|---|
| Pearson r | **−0.922** |
| p 值 | **3.3 × 10⁻¹²** |
| 拟合 | survival ≈ **67.97 − 6.24** × EGFR |

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

`sns.regplot` **只画**拟合线与 CI 阴影，**不打印** Pearson r、p 值或斜率方程；数字要另用 scipy（或 statsmodels）算

</div>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/regplot_egfr_survival.png" alt="EGFR vs 生存回归线与 95% 置信区间阴影带（与左侧代码一致）" class="h-[20rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3">

读法：斜率 −6.24 ≈ "在本数据范围内，EGFR 每升高 1，生存约缩短 6.2 个月"，**回归线的意义要能用语言说出来**

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成。lmplot=regplot分面版(hue/col)。数字全部2026-11-02实测。CBL:让学生先口头解读斜率和截距，再给标准口径。下一页专门讲阴影带(CI)。-->

---
layout: default
---

# CI 的含义：把"不确定性"画出来

<v-clicks>

- 回归线两侧的阴影带 = **95% 置信区间**：数据重采样 100 次，约 95 次的回归线落在此带内
- 带的宽窄 ↔ 样本量与散布：**样本量 n 越小带越宽**，中部窄、两端宽（杠杆点效应 / leverage effect）
- `regplot(ci=0)` 可关掉阴影试试：去掉不确定性信息的图**看起来好像更确定了，但其实显得更不真诚**

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

☆ 素质目标：统计图的"统计"二字 = **把不确定性画给读者看**：误差线、CI、分布带都是同一思想的体现（R 对照：`geom_smooth()` 的同样阴影带）

</div>

<!-- notes: 本讲灵魂页。现场ci=0对比一次，学生记忆深刻。预告：第15-16讲生存分析、第14讲交互火山图的显著性阈值线都是"不确定性可视化"家族。seaborn的CI由bootstrap估计，解释口径用"重采样"讲。-->

---
layout: section
sectionNumber: 4
sectionTitle: '分类可视化'
sectionTitleEn: 'Categorical Plots'
---

---
layout: default
hideFrame: true
density: compact
---

# boxplot / violinplot：一行替代上一讲的五行

<div class="hebmu-columns">

<div>

````md magic-move
```python
# 上一讲 matplotlib：先切组，再交图
groups = [
    lung.loc[lung['stage'] == s, 'egfr_expr'].dropna()
    for s in stage_order
]
ax.boxplot(groups, tick_labels=stage_order)
ax.violinplot(groups)                 # 无 tick_labels 参数
ax.set_xticks(range(1, len(groups)+1))
ax.set_xticklabels(stage_order)       # 刻度要另写
```

```python
sns.boxplot(data=lung, x='stage', y='egfr_expr',
            order=stage_order, color='#4c72b0')

# 小提琴 = 箱线 + 密度轮廓；适合看分布形态
sns.violinplot(data=lung, x='stage', y='egfr_expr',
               order=stage_order, inner='quartile')
```
````

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

**命令式 (imperative)** = 说"怎么做"（切组再交图）；**声明式 (declarative)** = 说"要什么"（`x=`/`y=`）：声明式是命令式之上的一层抽象

</div>

<v-clicks>

- `x=分组列, y=数值列`：不用再自己切组（声明式写法的优势）
- **小提琴需较大样本**（每组 >50 更可靠；本数据每组 3–9 人 → 课堂演示可以，**论文慎用**）

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/box_violin_egfr_stage_stacked.png" alt="各分期 EGFR 箱线图与小提琴图对照（与左侧代码一致）" class="w-full h-[26rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

诚实画图：n=30 画小提琴，"形状"是估计出来的：要么叠原始点，要么退回箱线

</div>

</div>

</div>

<!-- notes: 左栏 magic-move 两拍：① 第11讲 groups+ax.boxplot → ② sns.boxplot/violinplot 一行。右图上下排列：上箱线、下小提琴。小提琴样本量警示是大纲第12讲考点。inner='quartile'让小提琴显示四分位。-->

---
layout: default
hideFrame: true
density: compact
---

# stripplot / swarmplot：把原始数据点叠上去

<div class="hebmu-columns">

<div>

```python
sns.boxplot(data=lung, x='stage', y='egfr_expr',
            order=stage_order, color='#dddddd')
sns.stripplot(data=lung, x='stage', y='egfr_expr',
              order=stage_order,
              color='#333333', size=4)
```

<v-clicks>

- 只看箱线看不清**分布形态**（比如有没有多峰）；叠上每个点才看得见（n=30 小样本的诚实画法）
- `swarmplot`：自动避让不重叠，数据量大时慢；`stripplot` + jitter 通用
- 医学应用：治疗组间比较 + 展示全部患者（审稿人喜欢）

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/box_strip_overlay_egfr.png" alt="灰色箱线打底、深色原始数据点叠加的分期 EGFR 图（与左侧代码一致）" class="w-full h-[26rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-procedure mt-3">

推荐画法：**灰色箱线打底 + 深色原始点叠加**：统计摘要与原始数据同图

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成（两行代码画进同一Axes）。这是本讲可以带走的"发表级画法"。现场对比纯箱线vs箱线+点。n=30的swarmplot毫无压力（慢是大样本问题，顺带提一句）。matplotlib实现同样效果要循环+偏移：再一次对比。-->

---
layout: default
hideFrame: true
density: compact
---

# barplot：自动 mean + 95% CI 的"统计图层"

<div class="hebmu-columns">

<div>

````md magic-move
```python
# matplotlib：先算均值，再交给 ax.bar
mean_expr = (lung.groupby('stage')['egfr_expr']
             .mean().reindex(stage_order))
ax.bar(stage_order, mean_expr.values, color='#4c72b0')
```

```python
sns.barplot(data=lung, x='stage', y='egfr_expr',
            order=stage_order, color='#4c72b0')
```
````

<v-clicks>

- **你给它什么：** `ax.bar` 要**现成的数字**（高度=你算好的均值）；`sns.barplot` 要**原始数据**（x/y 列名）
- **它画什么：** `ax.bar` 照着画；`sns.barplot` **自动算均值 ± 95% CI**（bootstrap）
- **出错风险：** `ax.bar` 算错就画错；`sns.barplot` 计算一致，CI 随样本量变化

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/barplot_egfr_ci.png" alt="各分期平均 EGFR 柱状图，带 95% CI 黑色误差线（与左侧代码一致）" class="h-[20rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3">

黑色误差线 = CI；**语义映射进 barplot 即得 `hue` 双重分组**

</div>

</div>

</div>

<!-- notes: 左栏 magic-move 两拍：① groupby mean + ax.bar → ② sns.barplot。右图由本页 seaborn 代码生成。概念增量："统计图层"=seaborn替你做统计。matplotlib bar画"你给的数"，责任在你；barplot画"它算的估计"，带上不确定性。学生作业里两种都要会选。-->

---
layout: default
hideFrame: true
density: compact
---

# catplot：统一接口 + 一行分面

<div class="hebmu-columns">

<div>

```python
# 按吸烟分左右两栏
sns.catplot(data=lung, x='stage', y='egfr_expr',
            kind='box', col='smoking',
            order=stage_order, height=3.5)
```

<v-clicks>

- `kind=` 一词切换图型：`box / violin / strip / swarm / bar / point / count`
- `col=` / `row=` 分面 ≈ ggplot `facet_wrap(~smoking)`：**分面从此一行**
- 返回 FacetGrid，可继续 `map()` 叠图层（第六节展开）

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/catplot_box_smoking.png" alt="按吸烟分左右两栏的各分期 EGFR 箱线图（与左侧代码一致）" class="h-[16rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3">

实测本数据：`col='smoking'` 左右两栏做亚组对比

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成（col 不传 col_order 时按数据出现顺序，yes 在左；y=egfr_expr）。catplot=FacetGrid+分类图的官方组合（书§9.2 Facet Grids小节用的就是它）。快问快答：想按分期×吸烟看egfr，col给谁？row给谁？-->

---
layout: section
sectionNumber: 5
sectionTitle: '矩阵可视化'
sectionTitleEn: 'Matrix Heatmaps'
---

---
layout: default
hideFrame: true
density: compact
---

# heatmap：相关矩阵一张图

<div class="hebmu-columns">

<div>

```python
vars4 = ['age', 'egfr_expr',
         'pd_l1_tps', 'survival_months']
# 第一步：算相关矩阵（第10讲已练）
corr = lung[vars4].corr()

sns.heatmap(corr, annot=True, fmt='.2f', cmap='vlag',
            vmin=-1, vmax=1, center=0)
```

实测矩阵（对角线=1）：

|  | age | egfr | pd_l1 | survival |
|---|---|---|---|---|
| **age** | 1.00 | 0.78 | 0.79 | −0.87 |
| **egfr** | 0.78 | 1.00 | **0.96** | −0.92 |
| **pd_l1** | 0.79 | **0.96** | 1.00 | **−0.95** |
| **survival** | −0.87 | −0.92 | **−0.95** | 1.00 |

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/heatmap_corr_four_vars.png" alt="四变量相关矩阵热图，红蓝发散配色，格内标注相关系数（与左侧代码一致）" class="h-[19rem] rounded shadow" />

</div>

</div>

<!-- notes: 右图由本页代码生成（图中annot数值与本表一致）。读图练习：找最强负相关(pd_l1-survival -0.95)和最强正相关(egfr-pdl1 0.96)。annot小矩阵显示数值,fmt控制小数位;cmap='vlag'红蓝发散色,center=0对称。第13讲clustermap将把这页扩展成聚类热图。diverging色板选cmap时 vmin/vmax/center三件套要一起给。-->

---
layout: default
hideFrame: true
density: compact
---

# heatmap 陷阱：NaN 格子去哪了？

<div class="hebmu-columns">

<div>

```python
# 第10讲同样的一套操作
pt = lung.pivot_table(values='survival_months',
                      index='stage',
                      columns='smoking',
                      aggfunc='median')
sns.heatmap(pt, annot=True, fmt='.1f', cmap='YlGnBu')
```

实测表（3 个组合无样本 → NaN）：

| stage | no | yes |
|---|---|---|
| I | 58.6 | — |
| II | 42.9 | 40.0 |
| IIIA | 29.8 | 24.9 |
| IIIB | — | 15.9 |
| IV | — | 5.9 |

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/heatmap_nan_median_survival.png" alt="分期×吸烟的中位生存热图，三个无样本组合自动留白（与左侧代码一致）" class="h-[19rem] rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3">

NaN 格子 heatmap **自动留白**（不画不报错），但你得能解释"为什么这里没有数"：I 期没人吸烟、IIIB/IV 期没有不吸烟者：**空白也是信息**

</div>

</div>

</div>

<!-- notes: 右图由本页代码生成（表中数值=图中annot：IIIB精确值15.95，fmt='.1f'渲染15.9；notebook的round(1)打印为16.0，同值不同舍入路径）。第10讲"先数行数"的姊妹课：空白格子=组合无样本。show一次annot留白效果。追问：如果想让空白格子显示灰色底色怎么办？（cmap配合set_bad/掩膜：课后拓展）。第13讲做聚类热图前必须先解决NaN。-->

---
layout: default
hideFrame: true
density: compact
---

# clustermap：下一讲预告

<div class="hebmu-columns">

<div>

```python
# 需要第10讲的 Z-score 矩阵：聚类热图的标准输入
expr_g = expr.set_index('patient_id')  # patient_id 是字符串列
z = (expr_g - expr_g.mean()) / expr_g.std()
sns.clustermap(z, cmap='vlag', center=0,
               method='ward', metric='euclidean')
```

<v-clicks>

- heatmap + **行列层次聚类**：表达模式相似的基因/样本自动聚在一起
- 参数三件套：`method`（ward/average/complete）× `metric`（euclidean/correlation）× 标准化
- 每一簇都需要生物学解释：**聚类是无监督的，不保证有意义**

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3">

下一讲（第13讲）专攻：聚类参数选择、注释色条、与 R `pheatmap` 的逐项对照：今天只需先行了解

</div>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/clustermap_zscore_preview.png" alt="20 基因 × 28 样本 Z-score 聚类热图，带行列树状图（与左侧代码一致）" class="h-[21rem] rounded shadow" />

</div>

</div>

<!-- notes: 右图由本页代码生成。1分钟预告即可,不展开参数。呼应第10讲Z-score:"那页的z矩阵就是clustermap的输入"：前后衔接。第13讲将用expr_matrix.csv+scipy亲手拆linkage。-->

---
layout: section
sectionNumber: 6
sectionTitle: '分面系统'
sectionTitleEn: 'Faceting'
---

---
layout: default
hideFrame: true
density: compact
---

# FacetGrid：分面的底层类

<div class="hebmu-columns">

<div>

```python
g = sns.FacetGrid(lung, col='smoking', height=3.5)
g.map_dataframe(sns.histplot, x='egfr_expr')

# 日常更常用 relplot / catplot 高级接口
# （内部就是 FacetGrid）
sns.relplot(data=d, x='egfr_expr',
            y='survival_months',
            col='smoking', hue='stage')
```

<v-clicks>

- 层级：`FacetGrid`（底层）← `relplot` / `catplot`（高级封装）：会用高级接口即可
- `col_wrap` 控制换行；子图默认**共享坐标轴**（便于组间对比）：需要各自独立时 `facet_kws={'sharey': False}`

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/facetgrid_relplot_smoking.png" alt="上排 FacetGrid 直方图、下排 relplot 散点，均按吸烟分两栏（与左侧代码一致）" class="w-full h-[22rem] object-contain rounded shadow" />

</div>

</div>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

**figure 级 ≠ 单个 `Axes`**：`relplot` / `catplot` / `pairplot` 等返回 `FacetGrid` / `JointGrid` / `PairGrid`：`FacetGrid` 只是其中一种

</div>

<!-- notes: 右图由本页代码生成（两段代码各出一图，上下合成一格）。大纲第12讲第六节FacetGrid要点全覆盖。scales讨论呼应R半程第5讲(facet scales)：fixed便于跨组比大小,free看组内细节,优先fixed。map_dataframe知道存在即可。-->

---
layout: default
hideFrame: true
density: compact
---

# seaborn 图 + matplotlib 精修：两条腿走路

<div class="hebmu-columns">

<div>

```python
ax = sns.boxplot(data=lung, x='stage',
                 y='egfr_expr', order=stage_order)
# seaborn图也是Axes！
ax.set(xlabel='Stage', ylabel='EGFR expression',
       title='EGFR by stage (n=30)')
ax.tick_params(axis='x', rotation=0)
fig = ax.get_figure()
fig.savefig('fig.png', dpi=300,
            bbox_inches='tight')  # 照旧
```

<v-clicks>

- seaborn 的 axes 级函数返回 **`Axes`**：上一讲全套 `ax.set/legend/savefig` 继续有效
- 快速切换风格：`sns.set_style('whitegrid')` / `set_theme()`（内核还是 matplotlib 的 rcParams）

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/seaborn/boxplot_ax_set_twolegs.png" alt="seaborn 箱线图经 ax.set 精修后的标题与轴标签（与左侧代码一致）" class="h-[20rem] rounded shadow" />

</div>

</div>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

**axes 级 = 单个 `Axes`**：`boxplot` / `histplot` / `regplot` 等返回 matplotlib `Axes`，不是 Grid

</div>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

**工作流定型：seaborn 出图 → matplotlib 精修 → savefig 收尾**

</div>

<!-- notes: 右图由本页代码生成（savefig 一行在演示时落盘，此处展示其产物）。本讲收束页：两个库的关系最终定型。figure级函数(jointplot/catplot)返回的不是Axes,精修走g.ax/g.fig：答疑高频点,提一句。-->

---
layout: default
hideFrame: true
density: compact
---

# matplotlib ↔ seaborn：两级 API 与对象关系

```mermaid
flowchart TB
  SNS["seaborn 统计绘图层"] --> MPL["matplotlib 渲染层"]

  SNS --> AXL["axes 级\nboxplot / histplot / regplot …"]
  SNS --> FIGL["figure 级\nrelplot / catplot / displot\npairplot / jointplot"]

  AXL -->|"返回 Axes；可传 ax="| Ax["matplotlib.Axes"]
  FIGL -->|"返回 Grid 管理器"| Grid["FacetGrid / JointGrid / PairGrid"]

  Grid -->|"持有 g.figure"| Fig["matplotlib.Figure"]
  Grid -->|"暴露 g.ax / g.axes"| Ax
  Fig --> Ax
```

<div class="hebmu-columns mt-2">

<div>

<v-clicks>

- seaborn **建在** matplotlib 之上：最终画到的仍是 `Figure` / `Axes`
- **axes 级**：像 matplotlib 的可替换件；返回 `Axes`，可用 `ax=` 拼进复杂图
- **figure 级**：自己创建并**拥有**整张图；返回 Grid，不能直接画进已有 `Axes`

</v-clicks>

</div>

<div>

<div class="hebmu-callout hebmu-callout-key" v-click>

**兼容点**：Grid ≠ `Axes`，但 `g.figure` / `g.ax` / `g.axes` **就是** matplotlib 对象：精修与 `savefig` 通道不断

</div>

<div class="hebmu-callout hebmu-callout-procedure mt-3" v-click>

口诀：**axes 级交 `Axes`；figure 级交 Grid；Grid 里仍是 matplotlib**

</div>

</div>

</div>

<!-- notes: 依据 seaborn 官方 tutorial/function_overview 与 FAQ：axes-level 画到单个 Axes 并返回；figure-level 经 FacetGrid 等管理 Figure；figure-level 包装 axes-level（kind=）；jointplot/pairplot 分别用 JointGrid/PairGrid。组合复杂图时官方建议 matplotlib 建版面 + axes 级填格。-->

---
layout: section
sectionNumber: 7
sectionTitle: '总结与作业'
sectionTitleEn: 'Summary & Assignment'
---

---
layout: default
---

# 课堂小测（快问快答）

<v-clicks>

1. 热身题（书ch5）：`x = 5`，`print(x > 5)` 与 `print(x <= 5)` 各输出什么？

2. 热身题（书ch7）：`has_a(word)` 的 for 循环里 if/else 两分支都写 `return`：错在哪？

3. `sns.scatterplot(..., hue='stage')` 一行替代了上一讲的哪三件事？

4. seaborn 的 `barplot` 与 matplotlib 的 `bar` 本质区别是什么？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-4" v-click>

答案：① **False / True**（边界条件：5>5 不成立）　② **只检查第一个字母就 return**（循环必在首轮退出）　③ 循环着色 + `label=` 登记 + `ax.legend()`：hue 一个参数全包　④ bar 画**你给的现成数字**；barplot **自动算均值 ± 95% CI**（统计图层）

</div>

<!-- notes: ①②为ThinkPythonSolutions题库热身题（assessments/quiz_bank/warmups_ch09-ch16.md 第12讲，MIT），检验第9-12讲条件/迭代留存；③④为本讲概念自检。①②快答，③④各请1名学生。-->

---
layout: default
---

# matplotlib ↔ seaborn ↔ ggplot2 三方速查表

| 任务 | ggplot2 (R) | matplotlib (OO) | seaborn |
|------|------|------|------|
| 分组配色+图例 | `aes(color=g)` | 循环 + `label=` + `legend()` | `hue=g` 一行 |
| 散点 | `geom_point()` | `ax.scatter` | `sns.scatterplot` |
| 回归线+CI | `geom_smooth()` | 手算+`ax.fill_between` | `sns.regplot` |
| 箱线（+原始点） | `geom_boxplot(+jitter)` | `ax.boxplot`+`scatter` | `boxplot`+`stripplot` |
| 小提琴 | `geom_violin()` | —（手拼） | `sns.violinplot` |
| 分面 | `facet_wrap(~g)` | `plt.subplots` 手动 | `col=` / `row=` |
| 直方/密度 | `geom_histogram/density` | `ax.hist` | `histplot` / `kdeplot` |
| 相关矩阵 | `geom_tile()` | `ax.imshow` | `sns.heatmap(annot=)` |
| 保存 | `ggsave()` | `fig.savefig()` | 返回Axes后照旧 |

<!-- notes: 课后发 PDF 版：四张速查表凑齐：第9讲 R↔Python、第10讲 R↔Pandas、第11讲 ggplot2↔matplotlib、本讲三方表。主题风格一行因版面所限移至总结页：sns.set_style()/theme_bw()/plt.rc()三者对应，见"两条腿走路"页。-->

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**hue 一行 + 统计图层 + 分面一行 = seaborn 让声明式写法的优势尽显；matplotlib 精修通道保留到底**

</div>

<v-clicks>

1. **hue=**：分组配色+图例一行（第11讲预告之问的最终答案）
2. **统计图层**：regplot 的 CI、barplot 的均值估计：把不确定性画给读者
3. **分面**：`col=/row=` 一行 facet
4. **两条腿**：seaborn 出图 → matplotlib 精修 → savefig(dpi=300)

</v-clicks>

<div class="mt-4">

下一讲：**clustermap 聚类热图**：今天那页 4×4 相关矩阵，将长成整张表达矩阵的聚类图谱

</div>

---
layout: default
---

# 课后作业（12-03 交）

<div class="text-sm">

1. **回归图实战**：`lung_clinical.csv` 用 `regplot` 画 EGFR vs Survival（回归线+CI），`annotate` 标注 Pearson r；`savefig` dpi=300。核对：r 应约 **−0.92**（p = 3.3×10⁻¹²）

2. **分类或矩阵（二选一）**：
   - A：`catplot(kind='box', col='smoking')` 画各分期 EGFR 对比（注意 `order=`）
   - B：`pivot_table`（分期×吸烟的中位生存）→ `heatmap`，并**用一句话解释图中的空白格子**（实测有 3 个）

3. **翻译题**：从第4讲示例代码（iris 散点/箱线/小提琴/密度任选一张）翻译成 seaborn 版本，提交：两边代码 + 两张图 + 一句对照说明（速查表可直接引用）

</div>

选做（不计分）：给第 2 题选 A 的同学，试着叠加 `stripplot` 原始点（提示：两个 axes 级函数共用同一 `ax`）。

<!-- notes: 交作业=1-2张PNG(dpi=300)+notebook或脚本+翻译题的对照说明。作业2的B选项回顾第10讲pivot_table五步流程。翻译题素材图改为第4讲示例（R半程只有第4讲系统讲过ggplot2，第5讲无作图作业）。-->

---
layout: default
---

# 预告：下一讲

```mermaid
flowchart LR
    A["第9-10讲\nPandas"] --> B["第11-12讲\nMatplotlib/Seaborn"]
    B --> C["第13讲\n聚类热图"]
    C --> D["第14讲\nPlotly交互"]
    D --> E["第15-16讲\n序列绘图/报告"]
```

**第13讲 生物信息学专用绘图：热图与聚类** · 2026-12-03（周四 6–7节）

- `clustermap` 全参数实战：`method` × `metric` × 标准化
- 注释色条（分子分型/治疗组）与 R `pheatmap` 逐项对照
- 第10讲的 Z-score 矩阵正式上线

<div class="hebmu-callout hebmu-callout-procedure mt-3">

预习：[seaborn clustermap 文档](https://seaborn.pydata.org/generated/seaborn.clustermap.html)（扫一遍参数名即可）；重看第10讲 Z-score 一页。思考：聚类热图的"行聚类"和"列聚类"各自回答什么生物学问题？

</div>

<!-- notes: 思考题答案：行聚类找表达模式相似的基因(共调控/通路)，列聚类找表达谱相似的样本(亚型/批次)。第13讲教案按地图文档设计：无书锚自建，矩阵用McKinney ch10聚合模式造，热身题ch12 sorted(key=len)+ch10哈希。-->

---
layout: end
endMessage: '谢谢聆听'
endMessageEn: 'Thank You'
---
