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
  - 从matplotlib到seaborn：hue的复仇
  - 分布可视化：histplot / kdeplot / pairplot
  - 关系可视化：regplot与置信区间
  - 分类可视化：boxplot / violinplot / catplot
  - 矩阵热图与分面系统
  - 总结、小测与作业
---

<!-- notes: 六个模块。主线一句话：上一讲手动干的活，seaborn帮你干了——但统计图的"统计"二字（CI、估计）是它真正的新增价值。-->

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

<v-clicks>

- 基于 matplotlib 的**高级统计绘图库** —— 画出来还是 matplotlib 的 Figure/Axes
- 四大核心优势：简洁 API、**美观默认样式**、Pandas 无缝集成、**内置统计估计**
- 探索性分析优先 seaborn；精细定制回落 matplotlib（**两条腿走路**）

</v-clicks>

```python
import seaborn as sns   # 行业惯例别名
```

<div class="hebmu-callout hebmu-callout-key mt-3">

上一讲最痛的一页（散点按分期着色：循环5次 + label + legend），seaborn 用**一个参数**解决 —— 这就是本讲开场

</div>

<!-- notes: 定位类比：matplotlib≈base R绘图系统，seaborn≈ggplot2。R对照一条线讲透。McKinney书§9.2：matplotlib较底层，seaborn简化常见统计图（本地镜像§9.2开头）。-->

---
layout: default
---

# hue= 一行完成分组配色 + 图例

```python
# 上一讲（matplotlib）：循环5次、手动label、手动legend —— 约5行
for s in stage_order:
    sub = lung[lung['stage'] == s]
    ax.scatter(sub['egfr_expr'], sub['survival_months'],
               color=stage_colors[s], label=s)

# 本讲（seaborn）：一行 —— 声明"按stage变色"
sns.scatterplot(data=lung, x='egfr_expr', y='survival_months',
                hue='stage', alpha=0.8)
```

<v-clicks>

- `hue` ≈ ggplot2 的 `aes(color=)`：**把列名映射给颜色**，分组/图例自动完成
- `hue_order=stage_order` 控制分组顺序；`palette=` 换色板

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

第11讲预告留下的思考题正式解答：R的 `aes(color=stage)`，Python 里对应的参数叫 **`hue`**

</div>

<!-- notes: 这是全讲最点题的一页。现场并排跑两个版本，秒表都不用——代码行数自己说话。hue_order强调一下：本数据默认字母序恰好等于分期顺序（I<II<IIIA<IIIB<IV），这是巧合——换成 T1/T2 或"1期/2期"这类命名就会乱序；分组有自然顺序时，hue_order 是保险带。-->

---
layout: default
---

# 数据准备：seaborn 吃长格式

```python
# 宽矩阵 → melt 转长（第10讲同款动作）
long = expr.melt(id_vars='patient_id', value_vars=genes,
                 var_name='gene', value_name='tpm')
long.shape        # (560, 3)：28样本 × 20基因
```

<v-clicks>

- **每行一个观测，每列一个变量** —— tidy data（R半程 `data.frame` 与第5讲 `melt` 的同款逻辑：一列一个变量）
- seaborn 绝大多数函数的 `data=` 参数直接吃 DataFrame + 列名
- `hue='gene'`、`col='stage'`……**一切语义映射的前提都是"变量在列上"**

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

口诀：**宽表给人看，长表给 seaborn 画** —— 转换动作只有 melt/pivot 一对（已练两次）

</div>

<!-- notes: 实测expr_matrix.csv: 28样本x20基因，melt后560行0缺失。这个动作第10讲练过、R半程pivot_longer练过，此处第三次见面——已是肌肉记忆。-->

---
layout: default
---

# pandas .plot()：DataFrame 自带的快速通道

```python
lung['egfr_expr'].plot(kind='hist', bins=15)        # Series.plot
lung.plot.scatter(x='egfr_expr', y='survival_months')  # DataFrame.plot
lung.plot(kind='box', by='stage', column='egfr_expr')
```

<v-clicks>

- `kind=` 一词切换：`line / bar / barh / hist / kde / density / box / scatter / pie / area`
- 定位：**速览用，精修转 matplotlib**（返回值就是 `AxesSubplot`，可直接 `ax.set(...)`）
- McKinney 书 §9.2 的 Table 9.3 是速查清单（预习材料）

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3">

⚠️ `by=`/`column=` 这类分组参数功能有限——正式分组统计图交给 seaborn（本讲主角）

</div>

<!-- notes: pandas.plot在书§9.2前半（本地镜像Table 9.3）。1分钟带过：知道有这条快速通道，报错时能认出即可。重点在seaborn。-->

---
layout: section
sectionNumber: 2
sectionTitle: '分布可视化'
sectionTitleEn: 'Distributions'
---

---
layout: default
---

# histplot / kdeplot：分布与密度

```python
fig, axes = plt.subplots(1, 2, figsize=(9, 3.5))
sns.histplot(data=lung, x='egfr_expr', bins=15, ax=axes[0])
sns.kdeplot(data=lung, x='egfr_expr', hue='stage',
            fill=True, alpha=0.3, ax=axes[1])
```

<v-clicks>

- `histplot` ≈ `ax.hist` + 自动图例；`kdeplot` ≈ R `geom_density`
- `bw_adjust` 控制带宽：**小=贴数据、大=更平滑**（类比直方图 bins）
- 实测 EGFR 范围 2.14–11.27；分期晚→分布右移，KDE 曲线自己讲故事

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

⚠️ KDE 是**估计出的曲线**，不是数据本身 —— 带宽选择影响形状，报告时注明参数

</div>

<!-- notes: 与R半程第3/4讲的density曲线完全同概念。n=30的KDE容易过拟合形状，正好用bw_adjust演示一下。seaborn函数与matplotlib混用：ax=参数把图画进现有Axes——两条腿走路的第一课。-->

---
layout: default
---

# jointplot：散点 + 边缘分布

```python
d = lung.dropna(subset=['egfr_expr', 'survival_months'])
sns.jointplot(data=d, x='egfr_expr', y='survival_months',
              kind='reg')     # kind: 'scatter'/'reg'/'kde'/'hex'
```

<v-clicks>

- 主图 + 上/右边缘直方图（或密度），一图三信息
- **医学应用**：两连续变量的相关强度 + 各自分布形态（EGFR 2.14–11.27，生存 2.9–60.1 个月）
- 返回 JointGrid —— 也支持 `plot_joint`/`plot_marginals` 精修

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

回归+边际分布一起看，corr = −0.92 的"形状感"比一个数字直观得多

</div>

<!-- notes: jointplot是独立figure级函数（不走ax=），说明seaborn函数分两级：axes级（ax=可进子图）与figure级（自己建图）。n=28有效样本。-->

---
layout: default
---

# pairplot：多变量关系全景

```python
vars4 = ['age', 'egfr_expr', 'pd_l1_tps', 'survival_months']
sns.pairplot(lung[vars4].dropna())
```

<v-clicks>

- 对角线=各变量分布，非对角=两两散点 —— **4×4=16 个子图一页看完**
- 实测亮点：`egfr_expr ↔ pd_l1_tps` r = **0.96** —— 高度共线，选变量时二选一
- `hue='stage'` 可加分组；变量多时**先筛选关键变量**（16格已到可读上限）

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

☆ 相关 ≠ 因果：egfr 与 pd_l1 同升同降，可能共受驱动突变调控 —— 需生物学验证

</div>

<!-- notes: 课程思政点（大纲第13讲相关性≠因果，此处首次铺垫）。实测corr矩阵：age-egfr 0.78, age-pdl1 0.79, egfr-pdl1 0.96, egfr-surv -0.92, pdl1-surv -0.95, age-surv -0.87。下节热图页会再回到这张矩阵。-->

---
layout: section
sectionNumber: 3
sectionTitle: '关系可视化'
sectionTitleEn: 'Relations & Regression'
---

---
layout: default
---

# regplot：回归线 + 95% 置信区间

```python
sns.regplot(data=d, x='egfr_expr', y='survival_months',
            scatter_kws={'alpha': 0.7}, line_kws={'color': '#c44e52'})
```

实测（28例完整样本，scipy）：

| 统计量 | 值 |
|---|---|
| Pearson r | **−0.922** |
| p 值 | **3.3 × 10⁻¹²** |
| 拟合 | survival ≈ **67.97 − 6.24** × EGFR |

<div class="hebmu-callout hebmu-callout-key mt-3">

解读口径：斜率 −6.24 ≈ "EGFR 每升高 1，生存约缩短 6.2 个月（在本数据范围内）" —— **回归线的意义要能用语言说出来**

</div>

<!-- notes: lmplot=regplot分面版(hue/col)。数字全部2026-11-02实测。CBL:让学生先口头解读斜率和截距，再给标准口径。下一页专门讲阴影带(CI)。-->

---
layout: default
---

# CI 的含义：把"不确定性"画出来

<v-clicks>

- 回归线两侧的阴影带 = **95% 置信区间**：数据重采样 100 次，约 95 次的回归线落在此带内
- 带的宽窄 ↔ 样本量与散布：**n 越小带越宽** —— 中部窄、两端宽（杠杆点效应）
- `regplot(ci=0)` 可关掉阴影试试：去掉不确定性信息的图**看起来更"确定"，但更不诚实**

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

☆ 素质目标：统计图的"统计"二字 = **把不确定性画给读者看** —— 误差线、CI、分布带都是同一思想（R 对照：`geom_smooth()` 的同款阴影）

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
---

# boxplot / violinplot：一行替代上一讲的五行

```python
# 上一讲：切组list + ax.boxplot(groups, tick_labels=stage_order)
sns.boxplot(data=lung, x='stage', y='egfr_expr',
            order=stage_order, color='#4c72b0')

# 小提琴 = 箱线 + 密度轮廓；适合看分布形态
sns.violinplot(data=lung, x='stage', y='egfr_expr',
               order=stage_order, inner='quartile')
```

<v-clicks>

- `x=分组列, y=数值列` —— 不用再自己切组（声明式写法的优势）
- **小提琴需较大样本**（每组 >50 更可靠；本数据每组 3–9 人 → 课堂演示可以，**论文慎用**）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

诚实画图：n=30 画小提琴，"形状"是估计出来的 —— 要么叠原始点，要么退回箱线

</div>

<!-- notes: 小提琴样本量警示是大纲第12讲考点。顺带回顾第11讲"先切组再交图"——seaborn吃x/y列名自动分组，声明式写法的优势再次体现。inner='quartile'让小提琴显示四分位。-->

---
layout: default
---

# stripplot / swarmplot：把原始数据点叠上去

```python
sns.boxplot(data=lung, x='stage', y='egfr_expr',
            order=stage_order, color='#dddddd')
sns.stripplot(data=lung, x='stage', y='egfr_expr',
              order=stage_order, color='#333333', size=4)
```

<v-clicks>

- **箱线不遮多峰**：每个点都看得见（n=30 小样本的诚实画法）
- `swarmplot`：自动避让不重叠，数据量大时慢；`stripplot` + jitter 通用
- 医学应用：治疗组间比较 + 展示全部患者（审稿人喜欢）

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3">

推荐姿势：**灰色箱线打底 + 深色原始点叠加** —— 统计摘要与原始数据同图

</div>

<!-- notes: 这是本讲可以带走的"发表级画法"。现场对比纯箱线vs箱线+点。n=30的swarmplot毫无压力（慢是大样本问题，顺带提一句）。matplotlib实现同样效果要循环+偏移——再一次对比。-->

---
layout: default
---

# barplot：自动 mean + 95% CI 的"统计图层"

```python
sns.barplot(data=lung, x='stage', y='egfr_expr',
            order=stage_order, color='#4c72b0')
```

<v-clicks>

| | matplotlib `ax.bar` | seaborn `sns.barplot` |
|---|---|---|
| 你给它什么 | **现成的数字**（高度=你算好的均值） | **原始数据**（x/y 列名） |
| 它画什么 | 照着画 | **自动算均值 ± 95% CI**（bootstrap） |
| 出错风险 | 手算错就画错 | 计算一致，CI 随样本量变化 |

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

McKinney 书 §9.2 的经典案例就是它 —— 黑色误差线 = CI；**语义映射进 barplot 即得 `hue` 双重分组**

</div>

<!-- notes: 这是本讲概念增量最大的一页："统计图层"=seaborn替你做统计。matplotlib bar画"你给的数"，责任在你；barplot画"它算的估计"，带上不确定性。学生作业里两种都要会选。书§9.2 tips案例对照（本地镜像）。-->

---
layout: default
---

# catplot：统一接口 + 一行分面

```python
sns.catplot(data=lung, x='stage', y='egfr_expr',
            kind='box', col='smoking',      # 按吸烟分左右两栏
            order=stage_order, height=3.5)
```

<v-clicks>

- `kind=` 一词切换图型：`box / violin / strip / swarm / bar / point / count`
- `col=` / `row=` 分面 ≈ ggplot `facet_wrap(~smoking)` —— **分面从此一行**
- 返回 FacetGrid，可继续 `map()` 叠图层（模块六展开）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

实测本数据：`col='smoking'` 两栏对比，II 期不吸烟中位生存 42.9 vs 吸烟 40.0 —— 亚组比较一句话的事

</div>

<!-- notes: catplot=FacetGrid+分类图的官方组合（书§9.2 Facet Grids小节用的就是它）。快问快答：想按分期×吸烟看egfr，col给谁？row给谁？中位生存数字来自第10讲分组表——直接引用。-->

---
layout: section
sectionNumber: 5
sectionTitle: '矩阵可视化'
sectionTitleEn: 'Matrix Heatmaps'
---

---
layout: default
---

# heatmap：相关矩阵一张图

```python
vars4 = ['age', 'egfr_expr', 'pd_l1_tps', 'survival_months']
corr = lung[vars4].corr()          # 第一步：算相关矩阵（ch10的功）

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

<!-- notes: 读图练习：找最强负相关(pd_l1-survival -0.95)和最强正相关(egfr-pdl1 0.96)。annot小矩阵显示数值,fmt控制小数位;cmap='vlag'红蓝发散色,center=0对称。第13讲clustermap将把这页扩展成聚类热图。diverging色板选cmap时 vmin/vmax/center三件套要一起给。-->

---
layout: default
---

# heatmap 陷阱：NaN 格子去哪了？

```python
pt = lung.pivot_table(values='survival_months',
                      index='stage', columns='smoking',
                      aggfunc='median')      # 第10讲同款
sns.heatmap(pt, annot=True, fmt='.1f', cmap='YlGnBu')
```

实测表（3 个组合无样本 → NaN）：

| stage | no | yes |
|---|---|---|
| I | 58.6 | — |
| II | 42.9 | 40.0 |
| IIIA | 29.8 | 24.9 |
| IIIB | — | 16.0 |
| IV | — | 5.9 |

<div class="hebmu-callout hebmu-callout-key mt-3">

NaN 格子 heatmap **自动留白**（不画不报错）—— 但你得能解释"为什么这里没有数"：I 期没人吸烟、IIIB/IV 期没有不吸烟者 —— **空白也是信息**

</div>

<!-- notes: 第10讲"先数行数"的姊妹课：空白格子=组合无样本。show一次annot留白效果。追问：如果想让空白格子显示灰色底色怎么办？（cmap配合set_bad/掩膜——课后拓展）。第13讲做聚类热图前必须先解决NaN。-->

---
layout: default
---

# clustermap：预告下一讲

```python
# 需要第10讲的 Z-score 矩阵 —— 聚类热图的标准输入
z = (expr - expr.mean()) / expr.std()
sns.clustermap(z, cmap='vlag', center=0,
               method='ward', metric='euclidean')
```

<v-clicks>

- heatmap + **行列层次聚类**：表达模式相似的基因/样本自动聚在一起
- 参数三件套：`method`（ward/average/complete）× `metric`（euclidean/correlation）× 标准化
- 每一簇都需要生物学解释 —— **聚类是无监督的，不保证有意义**

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3">

下一讲（第13讲）专攻：聚类参数选择、注释色条、与 R `pheatmap` 的逐项对照 —— 今天只需先行了解

</div>

<!-- notes: 1分钟预告即可,不展开参数。呼应第10讲Z-score:"那页的z矩阵就是clustermap的输入"——前后衔接。第13讲将用expr_matrix.csv+scipy亲手拆linkage。-->

---
layout: section
sectionNumber: 6
sectionTitle: '分面系统'
sectionTitleEn: 'Faceting'
---

---
layout: default
---

# FacetGrid：分面的底层类

```python
g = sns.FacetGrid(lung, col='smoking', height=3.5)
g.map_dataframe(sns.histplot, x='egfr_expr')

# 日常更常用 relplot / catplot 高级接口（内部就是 FacetGrid）
sns.relplot(data=d, x='egfr_expr', y='survival_months',
            col='smoking', hue='stage')
```

<v-clicks>

- 层级：`FacetGrid`（底层）← `relplot` / `catplot`（高级封装）—— 会用高级接口即可
- `col_wrap` 控制换行；子图默认**共享坐标轴**（便于组间对比）——需要各自独立时 `facet_kws={'sharey': False}`
- R 对照：`facet_wrap(~smoking, scales=)` 同款语义

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

分面 > 堆叠：**同一张图按亚组复制 N 份**，比把四组塞进一个坐标轴可读得多 —— 第4讲 ggplot 的经验在 Python 完全成立

</div>

<!-- notes: 大纲第12讲第六节FacetGrid要点全覆盖。scales讨论呼应R半程第5讲(facet scales)——fixed便于跨组比大小,free看组内细节,优先fixed。map_dataframe知道存在即可。-->

---
layout: default
---

# seaborn 图 + matplotlib 精修：两条腿走路

```python
ax = sns.boxplot(data=lung, x='stage', y='egfr_expr', order=stage_order)
ax.set(xlabel='Stage', ylabel='EGFR expression',
       title='EGFR by stage (n=30)')       # seaborn图也是Axes！
ax.tick_params(axis='x', rotation=0)
fig = ax.get_figure()
fig.savefig('fig.png', dpi=300, bbox_inches='tight')   # 照旧
```

<v-clicks>

- seaborn 的 axes 级函数返回 **`AxesSubplot`** —— 上一讲全套 `ax.set/legend/savefig` 继续有效
- 风格一键换：`sns.set_style('whitegrid')` / `set_theme()`（内核还是 matplotlib 的 rcParams）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3">

**工作流定型：seaborn 出图 → matplotlib 精修 → savefig 收尾** —— 第11讲没有被浪费，它是你的"逃生通道"

</div>

<!-- notes: 本讲收束页：两个库的关系最终定型。figure级函数(jointplot/catplot)返回的不是Axes,精修走g.ax/g.fig——答疑高频点,提一句。-->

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

2. 热身题（书ch7）：`has_a(word)` 的 for 循环里 if/else 两分支都写 `return` —— 错在哪？

3. `sns.scatterplot(..., hue='stage')` 一行替代了上一讲的哪三件事？

4. seaborn 的 `barplot` 与 matplotlib 的 `bar` 本质区别是什么？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-4" v-click>

答案：① **False / True**（边界条件：5>5 不成立）　② **只检查第一个字母就 return**（循环必在首轮退出）　③ 循环着色 + `label=` 登记 + `ax.legend()` —— hue 一个参数全包　④ bar 画**你给的现成数字**；barplot **自动算均值 ± 95% CI**（统计图层）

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

<!-- notes: 课后发 PDF 版——四张速查表凑齐：第9讲 R↔Python、第10讲 R↔Pandas、第11讲 ggplot2↔matplotlib、本讲三方表。主题风格一行因版面所限移至总结页：sns.set_style()/theme_bw()/plt.rc()三者对应，见"两条腿走路"页。-->

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**hue 一行 + 统计图层 + 分面一行 = seaborn 让声明式写法的优势尽显；matplotlib 精修通道保留到底**

</div>

<v-clicks>

1. **hue=**：分组配色+图例一行（第11讲预告之问的最终答案）
2. **统计图层**：regplot 的 CI、barplot 的均值估计 —— 把不确定性画给读者
3. **分面**：`col=/row=` 一行 facet
4. **两条腿**：seaborn 出图 → matplotlib 精修 → savefig(dpi=300)

</v-clicks>

<div class="mt-4">

下一讲：**clustermap 聚类热图** —— 今天那页 4×4 相关矩阵，将长成整张表达矩阵的聚类图谱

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
