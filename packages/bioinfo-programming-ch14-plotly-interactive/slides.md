---
theme: hebmu
title: 第十四讲 高级可视化与交互：Plotly
info: |
  生物信息学应用语言课程 — 第十四讲
  高级可视化与交互：Plotly (Interactive Visualization with Plotly)
  河北医科大学 · 生物信息学专业
layout: cover
coverAuthor: '董立龙'
coverDate: '2026-12-10'
courseName: '生物信息学应用语言'
courseNameEn: 'The Languages in Bioinformatics'
sessionNumber: 14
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
exportFilename: ch14-plotly-interactive
---

# 第十四讲 高级可视化与交互：Plotly
## Interactive Visualization with Plotly

---
layout: default
---

# 本讲学习目标 Learning Objectives

**Knowledge**
- 复述 plotly.express 与 graph_objects 的两层关系（express 快速出图，graph_objects 精细定制）
- 说出交互图三件套：hover 悬停查数、缩放、图例点选，静态图做不到的事
- 归纳 `hover_name` / `hover_data` / `hovertemplate` 三个层级的悬停信息控制

**Ability**
- 用 `px.scatter` 画交互散点并完成分组配色（`color=` ≈ seaborn 的 `hue=`）
- 画出带阈值线、灰底高亮的**交互火山图**，hover 显示基因名 / log2FC / padj
- 用 z-score → PCA → `px.scatter_3d` 出 3D 降维图；用 `fig.write_html()` 交付自包含交互件

**Thinking**
- 交互性的价值 = **把"精确读数"还给读者**（第13讲热图"不追求精确读数"的短板）
- 3D 与交互的诚实性：能旋转的图也能**骗人**：视角即参数，图注要写清

<!-- notes: 前测（举手调查）：预习跑通第一张 px 散点的举手？看过 plotly 画廊的举手？第13讲思考题（560格怎么"查"）想过答案的举手？开场即答思考题，首尾呼应。-->

---
layout: table-of-contents
contentTitle: '目录 | Contents'
contentItems:
  - 从静态到交互：hover 查数
  - 交互火山图：plotly.express 实战
  - 3D 降维视图：PCA 与 scatter_3d
  - 层级数据：sunburst 与 icicle
  - R 对照、总结与作业
---

<!-- notes: 五个模块。主线一句话：前三讲的图"给人看"，本讲的图"给人查"：hover 把精确数值还给读者，HTML 交付让读者自带放大镜。演示数据新增 deg_results.csv 与 go_hierarchy.csv（均为脚本可复现的模拟教学数据）。-->

---
layout: section
sectionNumber: 1
sectionTitle: '从静态到交互'
sectionTitleEn: 'From Static to Interactive'
---

---
layout: default
---

# 为什么交互：560 格怎么"查"？

<v-clicks>

- 第13讲预告的思考题：静态热图 **560 个格子**，读者想知道"LC012 的 EGFR 值"怎么办？
- 静态图的答案：annot 全标（太挤）或查原始表（脱离图）：**图与数值分离**
- 交互图的答案：**hover 悬停**：鼠标停在哪格，哪格的 基因×患者×数值 三元组弹出来
- 这并不只是展示效果：审稿人、临床合作者、你自己复查，都需要"**从图回到数**"的通道

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

交互性的本质 = **把精确读数还给读者**：静态图负责"一眼看模式"，交互图负责"动手查数值"

</div>

<!-- notes: 开场即答第13讲思考题，首尾呼应。用第13讲那张 clustermap 截图现场对照：想查LC012的EGFR只能翻表。过渡：哪个库能做交互？-->

---
layout: default
---

# plotly 与 plotly.express：两层接口

```python
import plotly.express as px     # 快速出图：一行一张交互图（本课重点）
import plotly.graph_objects as go   # 底层：精细定制（今天只介绍）
```

<v-clicks>

- **express ≈ seaborn 的角色，graph_objects ≈ matplotlib 的角色**：两层结构第三次出现
  （第11讲 pyplot/面向对象 → 第12讲 axes级/figure级 → 今天 express/graph_objects）
- 画出来的是**网页**：notebook 里内嵌可交互，`write_html()` 存成独立文件
- 与 matplotlib 无依赖关系：生态里并行的两条路（第12讲 seaborn 经验**语法上**直接迁移）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

工作流定型（分层精修升级版）：**px 出图 → 需要精修时 go.Figure → write_html 交付**

</div>

<!-- notes: 两层接口呼应第11/12讲："库换了，分层思想没换"。强调 express 语法与 seaborn 几乎同款（data=/x=/y=/color=），学生已有经验全部可用。go 层今天不写代码，指认即可。-->

---
layout: default
---

# 第一张交互图：px.scatter

<div class="hebmu-columns">

<div>

```python
lung = pd.read_csv('demo_data/lung_clinical.csv')

fig = px.scatter(
    lung,
    x='egfr_expr',
    y='survival_months',
    color='stage',
    hover_name='patient_id',
    title='EGFR vs Survival (n=30)',
)
fig.show()      # notebook 内嵌交互：悬停、框选缩放、图例点选
```

<v-clicks>

- 语法与 seaborn 对照：`data=`→`data=`，`hue=`→**`color=`**，新增 `hover_name=`
- 试三件事：**悬停**看患者三元组、**框选**放大、**点图例**开关分期

</v-clicks>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/px_scatter_egfr_survival.html"
  title="EGFR vs Survival interactive scatter"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

<p class="text-sm mt-2" v-click>

相关系数 r = −0.92（第11–12讲提到过）：数据没变，图上可读出精确值的能力变了

</p>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

同一份数据第三次出现（散点→regplot→交互散点）：**你越来越会"问"这份数据了**

</div>

</div>

</div>

<!-- notes: 右栏是自包含 HTML（slide 上即可悬停/框选/图例）。PNG 仍保留作导出/讲义兜底；课堂也可再开 fig.show() 全屏演示。现场必做：悬停LC029（EGFR 11.27、生存4.7，第11讲注释过的关键案例），框选右上象限。图例点选：把IV期关掉，散点立减。让学生亲手传阅或投屏操作。-->

---
layout: default
---

# hover ⓪：默认卡片

<div class="hebmu-columns">

<div>

```python
fig = px.scatter(
    lung,
    x='egfr_expr',
    y='survival_months',
    color='stage',
)
```

<v-clicks>

- 默认卡片自动列出映射到图上的字段（x、y、color）
- 能查数，但标题不醒目，也没有 age / smoking
- 悬停任一数据点：只见 EGFR / 生存 / 分期，没有患者 ID 标题

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

默认 = 只显示画在图上的字段

</div>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/hover_l0_default.html"
  title="hover level 0 · default"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

</div>

</div>

<!-- notes: Level 0 是基线：默认悬停卡只列画在图上的字段。下一页 ① 才加 hover_name 做成患者标题。右栏悬停任一数据点，确认没有 patient_id 标题行。-->

---
layout: default
---

# hover ①：hover_name 加粗标题

<div class="hebmu-columns">

<div>

```python
fig = px.scatter(
    lung,
    x='egfr_expr',
    y='survival_months',
    color='stage',
    hover_name='patient_id',  # 加粗标题
)
```

<v-clicks>

- `hover_name` 把一列提成卡片顶部的**加粗标题**（这里是患者 ID）
- 坐标轴上的 x/y 与 `color` 分组仍会自动列出
- 悬停任一数据点：标题行先看患者，再读 EGFR / 生存 / 分期

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

Level 1 = 把一列提成卡片标题

</div>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/hover_l1_name.html"
  title="hover level 1 · hover_name only"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

</div>

</div>

<!-- notes: Level 1 只改标题行。右栏悬停任一数据点，标题行应出现患者 ID（例如 LC029：EGFR 11.27、生存 4.7）。90% 场景先到 L1+L2；L3 留给火山图页。衔接：'LC10'<'LC2' 的码点序也会影响图例排序，下讲再以字符串为主线展开。-->

---
layout: default
---

# hover ②：hover_data 追加字段

<div class="hebmu-columns">

<div>

```python
fig = px.scatter(
    lung,
    x='egfr_expr',
    y='survival_months',
    color='stage',
    hover_name='patient_id',
    hover_data=['age', 'smoking'],  # 追加字段
)
```

<v-clicks>

- 在默认卡片上**追加**未画在轴上的列（age、smoking）
- 字典写法可预览：`{'padj':':.1e', 'p_value': False}`（火山图页会用到）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

90% 场景到这一层够用

</div>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/hover_l2_data.html"
  title="hover level 2 · hover_data"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

</div>

</div>

<!-- notes: Level 2 = 多贴几列。列表追加最常见；字典控格式/隐藏列留到火山图页实战。右栏悬停 LC029 应看到 age 与 smoking。-->

---
layout: default
---

# hover ③：hovertemplate 整卡重写

<div class="hebmu-columns">

<div>

```python
fig.update_traces(
    hovertemplate='EGFR=%{x:.2f}<br>生存=%{y:.1f} 月<extra></extra>'
)
```

<v-clicks>

- `%{x:.2f}` 是 Plotly 的数据槽语法（运行时填点的值）
- 中文标签和单位直接写进模板；只有插入 Python 变量时，才在外面套 f-string

</v-clicks>

<div class="text-sm" v-click>

```python
gene = 'EGFR'
fig.update_traces(
    hovertemplate=f'{gene}=%{{x:.2f}}<br>生存=%{{y:.1f}} 月<extra></extra>'
)
```

</div>

<v-clicks>

- `<extra></extra>` 清空副框；`hover_name` 标题行通常也不再显示

</v-clicks>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/hover_l3_template.html"
  title="hover level 3 · hovertemplate"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

<div class="hebmu-callout hebmu-callout-warning mt-3 text-sm w-full" v-click>

⚠️ 别混淆：`%{x}` 是 Plotly 语法，不是 Python 的 `%` 格式化；f-string 先填 Python 变量；`%{}` 留给 Plotly 悬停时填

</div>

</div>

</div>

<!-- notes: Level 3 = 整张卡片重写。学生易犯：把 f-string 与 %{x} 混写。%{x:.2f} 控格式；<extra></extra> 置空副框（演示时说一句：标题行也被关掉）。火山图页再用字典 hover_data + 模板进阶。-->

---
layout: break
breakMinutes: 10
---

休息后继续：火山图、3D PCA 与层级图

---
layout: section
sectionNumber: 2
sectionTitle: '交互火山图'
sectionTitleEn: 'The Interactive Volcano'
---

---
layout: default
---

# 火山图：差异分析的标志图

<v-clicks>

- 生信标志性图型 **火山图(volcano plot)**：一次差异分析（肿瘤 vs 正常、处理 vs 对照）全部结果一张图
- 横轴 **log2FC**（变化方向与幅度），纵轴 **−log10(p)**（统计显著性，越大越显著）
- 惯例阈值：`padj < 0.05` 且 `|log2FC| > 1`：右上上调、左上下调、中间灰色不显著
- −log10 的作用：把 10⁻⁹ 这种极小的数值，变成"越大越显著"的直观刻度

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

点数动辄几千：**静态火山图标不动每个点**，hover 查基因正是交互图的典型场景

</div>

<!-- notes: 火山图=散点图的应用（轴换了含义），画法学生已会。−log10(0.05)=1.30 这条线本讲要现场画。数据故事：deg_results.csv 是一项"肿瘤 vs 癌旁"模拟研究的上游结果，与第13讲"矩阵无分期信号"不冲突（那是本队列内部对照，这是另一项研究的分组对比）。-->

---
layout: default
---

# 读入上游结果：deg_results.csv

```python
deg = pd.read_csv('demo_data/deg_results.csv')   # 400 基因
deg['nlp'] = -np.log10(deg['p_value'])           # 造 −log10p 列
deg['category'] = np.select(
    [deg.padj.lt(0.05) & deg.log2fc.gt(1),       # 显著上调
     deg.padj.lt(0.05) & deg.log2fc.lt(-1)],     # 显著下调
    ['up', 'down'], default='ns')                # 其余灰
print(deg.shape)        # (400, 7)
```

<div class="text-sm mt-2 overflow-x-auto">

| gene | base_mean | log2fc | p_value | padj |
|------|----------:|-------:|--------:|-----:|
| AKT2 | 36.1 | 2.189 | 3.1×10⁻⁹ | 8.8×10⁻⁷ |
| EGFR | 5.3 | 1.941 | 4.4×10⁻⁹ | 8.8×10⁻⁷ |
| STK11 | 1.6 | −1.224 | 0.00147 | 0.0105 |

</div>

<v-clicks>

- 列：`gene / base_mean / log2fc / p_value / padj`：**读上游结果再画**是真实工作流
  （DESeq2/edgeR 跑完拿到的就是这张表；统计检验不是本讲内容）
- `np.select`：按条件贴标签（两支用 `np.where`，多支用它）
- 实测：显著上调 **41**、显著下调 **20**（padj<0.05 且 |log2FC|>1）

</v-clicks>

<!-- notes: "读上游结果"这步要停一下：真实项目里画图的输入常常是别人/上游 pipeline 的输出表：列名先看懂再动手。padj 与 p 的关系（多重校正后更保守）简要提及，检验方法留给后续统计课。41/20 为 2026-11-15 实测（verify_deg_results.py 可复现）。-->

---
layout: default
density: compact
---

# 灰底高亮 + 阈值线：火山图成型

<div class="hebmu-columns">

<div>

```python
fig = px.scatter(
    deg, x='log2fc', y='nlp',
    color='category', hover_name='gene',
    color_discrete_map={
        'ns': '#d9d9d9',
        'up': '#c44e52', 'down': '#4c72b0',
    },
)
fig.add_hline(y=-np.log10(0.05),
              line_dash='dash', line_color='grey')
fig.add_vline(x=1, line_dash='dash',
              line_color='grey')
fig.add_vline(x=-1, line_dash='dash',
              line_color='grey')
fig.show()
```

<v-clicks>

- 灰底策略 = 第12讲"灰色箱线打底"同款思想：**背景降噪，信号高亮**
- `color_discrete_map` 手动配色（沿用课程红蓝色系：红=上调，蓝=下调）

</v-clicks>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/volcano_thresholds.html"
  title="Volcano plot with thresholds"
  class="w-full h-[18rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

<p class="text-sm mt-2 w-full" v-click="3">

阈值线 `add_hline/add_vline` ≈ matplotlib 的 `axhline/axvline`

</p>

<div class="hebmu-callout hebmu-callout-key mt-2 w-full text-sm" v-click="4">

图注规范（第13讲带回的一句话继续有效）：**阈值 + 校正方法 + 对比方向**，三个都要写

</div>

</div>

</div>

<!-- notes: 右栏是自包含 HTML（slide 上即可悬停/框选/图例）。轴范围实测：log2fc −2.08~2.38，−log10p 最大 8.51。现场把阈值线加上前后对比一次："判定标准画在图上，读者不用猜"。np.select 造的 category 决定图例顺序，衔接热身题①（字符串排序决定显示顺序）。-->

---
layout: default
density: compact
---

# hover 查基因：把读数还给读者

<div class="hebmu-columns">

<div>

```python
fig = px.scatter(
    deg, x='log2fc', y='nlp',
    color='category', hover_name='gene',
    hover_data={
        'log2fc': ':.2f', 'padj': ':.1e',
        'p_value': False, 'base_mean': ':.1f',
    },
)
```

<v-clicks>

- **悬停即查**：卡片给出基因名（加粗）+ log2FC + padj，静态图贴 10 个标签就糊，交互图悬停 400 个也不挤
- **试一下**：悬停 **EGFR** → log2FC **1.94**，padj **8.8×10⁻⁷**（−log10p = 8.36，右上区）
- `hover_data` 用字典：`':.2f'` 控格式，`False` 隐藏列，想展示多少自己定

</v-clicks>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/volcano_hover.html"
  title="Volcano plot with hover data"
  class="w-full h-[18rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

<div class="hebmu-callout hebmu-callout-key mt-2 w-full text-sm" v-click="4">

第13讲说"热图不追求精确读数"，今天落实：**模式一眼看，数值随手查**

</div>

</div>

</div>

<!-- notes: 右栏是自包含 HTML（slide 上即可悬停查基因）。EGFR 显著上调与课程故事线一致（第11-12讲：分期晚表达高、r=−0.92）。全场最显著：AKT2（log2fc 2.19，padj 8.8e-07）。下调锚点：STK11（−1.22，padj 0.010）。让学生自己 hover 找"最显著的下调基因"当课堂小游戏。-->

---
layout: default
---

# 交付：write_html 与 go 精修

```python
fig.write_html('volcano.html')      # 自包含交付：断网也能开（作业标准）
```

<v-clicks>

- **`write_html()` 自包含**：对方没装 Python，浏览器双击就能开，作业从交 PNG 改为交 HTML
- 交付用**默认值**（内嵌 JS 约 4-5 MB，离线可开）；`include_plotlyjs='cdn'` 更小（约 38 KB）但要联网，课堂演示可以，交作业别用
- go 层精修（今天只介绍）：express 不够用时回落 `fig.add_trace(go.Scatter(...))`，第三次提到**分层精修**这个概念了

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3" v-click>

交付三件套更新：预览 PNG / 投稿 PDF 矢量（前几讲）/ **分享查数 HTML**（本讲新增）

</div>

<!-- notes: 作业一律交HTML（自包含默认值，离线可开最稳）。思政点：自包含HTML=可重复研究的分享件：审稿人/合作者拿到手就能复查每个点，图形与数据不再分离。kaleido（plotly静态导出）本课不装不提。-->

---
layout: section
sectionNumber: 3
sectionTitle: '3D 降维视图'
sectionTitleEn: '3D PCA View'
---

---
layout: default
---

# PCA 三句话 + 一行代码

```python
from sklearn.decomposition import PCA

z = (expr - expr.mean()) / expr.std()      # 第13讲同款 z-score
pc = PCA(n_components=3).fit_transform(z)  # 28×20 → 28×3
print(PCA(n_components=3).fit(z).explained_variance_ratio_)
# [0.149 0.126 0.106]：PC1–3 累计解释 38.2%
```

<v-clicks>

- PCA 三句话：**找方差最大的方向**作为新轴；z-score 先行（量纲一致才公平）；前几维当作数据概览
- z-score 第 **4** 次出现：第10讲造 → 第12讲提出 → 第13讲正式使用 → 今天喂给 PCA
- sklearn 是黑盒？先当"投影工具"用；手写版（中心化 + SVD 三行）课堂不展开

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

降维的动机：20 维人眼看不了，**降到 3 维才画得出来**

</div>

<!-- notes: 不推数学（特征值/特征向量不展开），一句话"方差最大的方向"够用。38.2%对20个基因属正常，解释率不高也先看一眼。scikit-learn 环境里早装好（environment.yml），第15-16讲不再用它。-->

---
layout: default
density: compact
---

# px.scatter_3d：28 位患者 × 分期

<div class="hebmu-columns">

<div>

```python
stage = (
    lung.set_index('patient_id')['stage']
    .reindex(expr.index)
)

fig = px.scatter_3d(
    x=pc[:, 0], y=pc[:, 1], z=pc[:, 2],
    color=stage, hover_name=expr.index,
    labels={
        'x': 'PC1 (14.9%)',
        'y': 'PC2 (12.6%)',
        'z': 'PC3 (10.6%)',
    },
)
fig.write_html('pca3d.html')
```

<v-clicks>

- 拖动旋转、滚轮缩放、悬停查患者：**3D 只有转得动才有意义**
- 实测：各分期色点**混在一起**，看不见聚团，与第13讲 `row_colors` 结论一致：本矩阵无分期信号
- 一张图里两个数据：`pc`（降维结果）+ `stage`（临床注释），**降维图也要带注释看**

</v-clicks>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/pca_scatter_3d.html"
  title="PCA 3D scatter by stage"
  class="w-full h-[20rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

<div class="hebmu-callout hebmu-callout-key mt-2 w-full text-sm" v-click="4">

PCA 图的标准动作：z-score → 降维 → **临床注释着色** → 找亚型信号（TCGA 分型论文的起手式）

</div>

</div>

</div>

<!-- notes: 右栏是自包含 HTML（slide 上即可拖转/悬停）。与第13讲的无监督原则呼应：聚类没找到分期信号，PCA同样没有：两个无监督方法交叉验证同一结论，这本身就是科学（一致性证据）。悬停找LC019/LC021（第13讲最先合并的两例）看位置是否相近，把两讲串起来。-->

---
layout: default
---

# 3D 的诚实性：视角即参数

<v-clicks>

- **能旋转 = 能挑视角**：转到某个角度，两组"看起来"分开了，而数据没变
- 论文静态 3D 散点尤甚：读者拿到的只是一个被选中的视角截图
- 规则三条：默认视角先看、多转几圈再下结论、交互件交付（**让别人也能转**）
- 2D 能说清就不用 3D：3D 的正当场景：**降维结果本身就是三维**（如 PCA 前3主成分）

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

☆ 可视化伦理（第3/4讲、第13讲一脉）：色板会骗人、截断轴会骗人、**视角也会骗人**：交互图的可重复版本（HTML）是最好的"诚实证明"

</div>

<!-- notes: 本页对应 Thinking 目标。现场演示：旋转到某个角度让IV期点"看似"成簇，再转回去，10秒教会怀疑视角。衔接：作业交 HTML 不交截图，因为交付的是"可复查的视角自由"。-->

---
layout: section
sectionNumber: 4
sectionTitle: '层级数据'
sectionTitleEn: 'Hierarchical Data'
---

---
layout: default
---

# 三种层级可视化

<v-clicks>

- 生信的另一半数据是**层级**：GO/KEGG 通路树、物种分类树（界门纲目科属种）、染色体→基因
- 三种层级图：**sunburst**（同心圆）/ **icicle**（冰柱）/ **treemap**（矩形嵌套）
- 你已经认识它的相关图型：**第13讲的树状图**：同一棵树，从"挂在旁边"变成"图本体"

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

同一棵树，三种排版：先熟悉一下，下一页从 **sunburst** 动手

</div>

<!-- notes: 概览页：先立"生信另一半是层级"，再点名三种层级图，再回指第13讲树状图。不放代码、不放 iframe，下一页才 sunburst 实战。-->

---
layout: default
---

# sunburst：层级的圆形排版

<div class="hebmu-columns">

<div>

```python
go = pd.read_csv('demo_data/go_hierarchy.csv')   # 通路→基因 两级,含 mean_tpm
fig = px.sunburst(go, path=['pathway', 'gene'], values='mean_tpm')
```

<v-clicks>

- `path=` 从粗到细指定层级（内圈通路 → 外圈基因）
- `values=` 定扇区大小：这里用 `mean_tpm`
- 点扇区可下钻、双击返回：**交互性第三次出现**

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

`path=` + `values=`：**20 个基因的归属，一个圆看懂**

</div>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/sunburst_go.html"
  title="GO hierarchy sunburst"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

</div>

</div>

<!-- notes: 右栏是自包含 HTML（slide 上即可点扇区下钻）。数据：3通路20基因，mean_tpm来自expr_matrix实测（RTK/MAPK 12基因 TPM合计165.0；细胞周期与命运 4基因273.9；PI3K与氧化应激 4基因76.8）。树状图↔旭日图的"同一棵树两种排版"承接上一页概览。-->

---
layout: default
---

# icicle：拉直的 sunburst

<div class="hebmu-columns">

<div>

```python
fig = px.icicle(
    go,
    path=[px.Constant('全部'), 'pathway', 'gene'],
    values='mean_tpm',
)
```

<v-clicks>

- `icicle` = sunburst 拉直的版本（上下分层的冰柱）
- 接口与 sunburst **完全相同**（path + values）：换一个函数名，换一种排版
- 正当场景：论文**黑白打印**更友好

</v-clicks>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/icicle_go.html"
  title="GO hierarchy icicle"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

</div>

</div>

<!-- notes: 右栏自包含 HTML。重点仍是"同接口换排版"。GO 真实树有 3-4 层（BP→term→gene），demo 两层为课堂可控，接口不变。-->

---
layout: default
---

# treemap：面积嵌套的矩形版

<div class="hebmu-columns">

<div>

```python
fig = px.treemap(
    go, path=['pathway', 'gene'],
    values='mean_tpm',
)
```

<v-clicks>

- `treemap` = 面积嵌套的矩形版（扇区变成方块）
- 正当场景：层级深、或要在块里**放标签**
- 三者怎么选：浅看 sunburst；深/要标签选 treemap；黑白打印选 icicle

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3" v-click>

书3《Python数据可视化：科技图表绘制》锚点：旭日/矩形树/冰晶图（ch6）；时间序列 range slider（ch9），画廊指认即可，本课数据无时间轴

</div>

</div>

<div class="flex flex-col items-center">

<iframe
  src="/plotly/treemap_go.html"
  title="GO hierarchy treemap"
  class="w-full h-[22rem] rounded shadow bg-white"
  loading="lazy"
></iframe>

</div>

</div>

<!-- notes: 右栏自包含 HTML。range slider 一句话：px.line(range_x=[...]) 时间轴滑动，本课 lung/expr 无时间维度，画廊指认即可。选择要点落在本页小结三种层级图。-->

---
layout: section
sectionNumber: 5
sectionTitle: 'R 对照与总结'
sectionTitleEn: 'R Crosswalk & Summary'
---

---
layout: default
---

# R 对照：plotly 也有 R 版

```r
library(plotly)
# 路线一：ggplot2 一次命令转交互（第4讲的图直接变"会动的"）
p <- ggplot(lung, aes(stage, egfr_expr, fill = stage)) + geom_boxplot()
ggplotly(p)

# 路线二：原生语法（~ 波浪号 ≈ px 的列名字符串）
plot_ly(lung, x = ~egfr_expr, y = ~survival_months, color = ~stage)
```

<v-clicks>

- R 与 Python 共用同一个 plotly 内核：交互图生态两边对等
- `ggplotly()`：声明式图层语法的交互优势：**ggplot2 学的语法一份两用**
- 写法对照：`aes(color=stage)` / `hue=stage` / `color='stage'` / `color=~stage`：四种语言一个语义

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

全课程绘图栈到此收齐：**R base / ggplot2 / matplotlib / seaborn / plotly**：绘图工具会更替，"要什么 vs 怎么画"这条轴没变过

</div>

<!-- notes: 本页为前8讲（R）学生建立"语法迁移"全景：四种库的分组配色参数一行排开（速查表同款）。plotly R包不要求学生装，看懂ggplotly()的定位即可。这句话"工具在换、轴线不变"是本课程绘图主线的收官表述，第16讲还会再小结一次。-->

---
layout: default
---

# 课堂小测（快问快答）

<v-clicks>

1. 热身题（书ch8）：`'Orange' < 'apple'` 的结果是？

2. 热身题（书ch13）：`x = 1`、`t = 1,`，`f'x is an int, {x}. t is a tuple, {t}'` 输出什么？

3. seaborn 的 `hue='stage'`，在 plotly.express 里对应哪个参数？

4. 要把交互图发给没装 Python 的临床合作者，正确做法是什么？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-4" v-click>

答案：① **`True`**（按码点：大写 'O'=79 在小写 'a'=97 之前）　② **`'x is an int, 1. t is a tuple, (1,)'`**（f-string 花括号内是表达式）　③ **`color='stage'`**　④ **`fig.write_html()`** 自包含 HTML，浏览器打开即可

</div>

<!-- notes: ①②为ThinkPythonSolutions题库热身题（assessments/quiz_bank/warmups_ch09-ch16.md 第14讲，MIT），检验字符串比较/f-string留存；③④为本讲概念自检。③快答；④追问一句"为什么不发PNG"（丢交互）。①的码点序正接图例排序易错点（LC10与LC2谁在前？）。-->

---
layout: default
---

# 全家族速查表（第 6 张）

| 任务 | ggplot2 (R) | matplotlib | seaborn | plotly.express |
|------|------|------|------|------|
| 分组配色 | `aes(color=g)` | 循环+`legend()` | `hue=g` | `color=g` |
| 散点 | `geom_point()` | `ax.scatter` | `sns.scatterplot` | `px.scatter` |
| 箱线 | `geom_boxplot()` | `ax.boxplot(list)` | `sns.boxplot` | `px.box` |
| 直方 | `geom_histogram()` | `ax.hist` | `sns.histplot` | `px.histogram` |
| 分面 | `facet_wrap(~g)` | `subplots` 手动 | `col=`/`row=` | `facet_col=`/`facet_row=` |
| 查数 | — | — | — | `hover_name`/`hover_data` |
| 3D | — | mpl_toolkits | — | `px.scatter_3d` |
| 保存 | `ggsave()` | `fig.savefig()` | 返回 Axes 后照旧 | `fig.write_html()` |

<div class="mt-2 text-sm">课后发 PDF 版：六张速查表收齐：R↔Python、R↔Pandas、ggplot2↔matplotlib、三方表、pheatmap对照、全家族表</div>

<!-- notes: 第六张速查表=绘图栈总览，第16讲总结课的素材。"查数"与"3D"两行是本讲独有增量：前三列全是"—"，正是本讲的不可替代性。回归线一行有意省略（px.trendline 需 statsmodels；2026-11-16 实测 bioinfo 环境已装 statsmodels 0.15.0，可用），课堂主线仍是 numpy 手拟 + add_trace，答疑如实告知两法皆可。-->

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**hover 查数 + 火山图实战 + 3D PCA + 三种层级图 + write_html 交付 = 交互可视化入门**

</div>

<v-clicks>

1. **两层接口**：px 快速出图 / graph_objects 精修：分层思想第三次复用
2. **交互三件套**：悬停查数、框选缩放、图例点选：把精确读数还给读者
3. **火山图**：读上游结果 → np.select 分色 → 阈值线 → hover 查基因（EGFR 1.94 / 8.8×10⁻⁷）
4. **诚实原则**：视角即参数：交付 HTML 让读者也能转、也能查

</v-clicks>

<div class="mt-4" v-click>

下一讲：**Python 与生物序列绘图**：从表格数据回到序列本身（以字符串为主线）

</div>

<!-- notes: 四点对应学习目标 K×2 + A×1 + T×1。"把精确读数还给读者"是本讲带走的一句话。预告衔接：第9讲GC含量函数的老朋友要回来了：字符串处理+Biopython。-->

---
layout: default
---

# 课后作业（12-17 交）

<div class="text-sm">

1. **交互火山图**：`deg_results.csv` → 三色灰底 + 两条阈值线 + hover 显示 基因名/log2FC/padj → `write_html('hw14_volcano.html')` 提交。核对：EGFR log2fc≈**1.94**、padj≈**8.8×10⁻⁷**；显著上调 **41** / 下调 **20**

2. **3D PCA**：`expr_matrix.csv` z-score → PCA 前 3 主成分 → `scatter_3d(color=分期, hover=患者ID)` → HTML；图注写明 **PC1–3 累计解释 38.2%** 与"未见分期聚团"

3. **翻译题**：把第11讲作业 4 的 ggplot2 箱线图翻译成 `px.box`（lung 或 iris 数据均可），提交：两边代码 + 两张图（R 静态 + Python 交互 HTML）+ 一句对照说明

</div>

选做（不计分）：用 `go_hierarchy.csv` 把 sunburst / icicle / treemap 各出一张，对比同一层级的三种排版，一句话说明你偏好哪种、为什么。

<!-- notes: 交作业=两个HTML+一个notebook/脚本+翻译题对照说明。作业1核对数字全部2026-11-15实测（verify_deg_results.py 可复现）。作业2图注要求呼应本讲"诚实原则"：写下"未见聚团"本身就是结论。作业3素材回指第11讲作业4：ggplot2箱线图，形成R→静态Python→交互Python三部曲。-->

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

**第15讲 Python 与生物序列绘图** · 2026-12-17（周四 6–7节）

- 回到序列本身：GC 含量滑窗、碱基组成、序列标识图(sequence logo)：**以字符串为主线**
- Biopython 入门：`Seq` 对象与 `SeqIO` 读写（FASTA 单行读写）
- 第9讲的 GC 含量函数、本讲的 hover，都将在序列图上汇合

<div class="hebmu-callout hebmu-callout-procedure mt-3">

预习：Think Python 3e [ch8 字符串与正则](https://allendowney.github.io/ThinkPython/)（`blank/chap08.ipynb` 课上同步填空）；重看第9讲"函数定义：以GC含量为例"一页。思考：一条 "ATCG…" 字符串，怎么变成**可以画图的数据**？

</div>

<!-- notes: 思考题答案：字符串→数值序列（滑窗GC率/碱基计数/k-mer频率）：序列分析的本质是"字符串统计"。热身题第15讲已备好（warmups 第15讲，ch8正则Q1）。第9讲GC函数复用是课程首尾大呼应，第16讲总结课再收全景。-->

---
layout: end
endMessage: '谢谢聆听'
endMessageEn: 'Thank You'
---
