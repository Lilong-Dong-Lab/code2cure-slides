---
theme: hebmu
title: 第十六讲 综合应用与报告生成
info: |
  生物信息学应用语言课程 — 第十六讲
  综合应用与报告生成 (Capstone: Analysis & Report)
  河北医科大学 · 生物信息学专业
layout: cover
coverAuthor: '董立龙'
coverDate: '2026-12-24'
courseName: '生物信息学应用语言'
courseNameEn: 'The Languages in Bioinformatics'
sessionNumber: 16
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
exportFilename: ch16-comprehensive-report
---

# 第十六讲 综合应用与报告生成
## Capstone: Comprehensive Analysis & Report

---
layout: default
---

# 本讲学习目标 Learning Objectives

**Knowledge**
- 说出 notebook 与报告的差别：报告 = 结构 + 图注 + 只说到数据支持程度的结论
- 复述五步法 **读→合→组→图→报告**，说出每一步对应哪一讲、哪张速查表

**Ability**
- 用 `rcParams` 在报告开头一处设置全报告图形样式
- 用 `jupyter nbconvert --to html` 一条命令交付自包含 HTML

**Thinking**
- 报告伦理：弱结果（r=0.17）如实写进局限，不夸大结论
- 主图选择三原则：信息密度、读者可解读、结论可验证

<!-- notes: 前测（举手调查）：预习重看七张速查表的举手？"只留一张图"想好答案的举手？本讲无新库新语法：全部旧知组装，对应目标是"交付"。开场即回应第1讲与第9讲提出的问题。-->

---
layout: table-of-contents
contentTitle: '目录 | Contents'
contentItems:
  - 为什么要写报告：两次开课问题的收官
  - 五步法：读、合、组、图、报告
  - Jupyter 报告工程：样式与交付
  - capstone 发布：任务、菜单、量表
  - R 对照、七表汇总与复习指引
---

<!-- notes: 五个模块。主线：今天不学新东西，把 8 讲的旧知组装成一份"别人能重跑、能看懂、能用"的报告。capstone 任务当堂发布，12-31 交。-->

---
layout: section
sectionNumber: 1
sectionTitle: '为什么要写报告'
sectionTitleEn: 'Why Reports'
---

---
layout: default
---

# 两次开课提出的问题，今天收官

<v-clicks>

- **第1讲**（R 前 8 讲开场）问：**为什么学习 R 和 Python**？人工智能兴起、工具链、就业
- **第9讲**（Python 后 8 讲开场）问：**"既然R这么好用，为什么还要学Python？"**：分工：R 管统计与出版级图形，Python 管建模、流程与工程化
- **第16讲**回答最后一层：**为什么要把分析做成报告**

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-key mt-3">

编程课的终点不是代码，是**可复现的交付**：别人拿到你的 notebook，能重跑、能看懂、能用。分析不被看见，就等于没有发生

</div>

<!-- notes: 首尾呼应：第1讲与第9讲的"为什么"问题在最后一讲收官。前两问答"为什么学"，本问答"学了之后交付什么"。节奏：这里只提出问题，不展开，答案由五步法示范自然给出。-->

---
layout: default
---

# notebook ≠ 报告：一份工作台范例的对照

<v-clicks>

- 工作台范例：本讲演示 notebook（`lecture16_demo.ipynb`，同一批 lung_clinical 病人）：分析是完整的，但它是**工作台**，不是**报告**
- 工作台：cell 顺序 = 思考顺序；图没有图注；结论散落在 `print` 输出里
- 报告：标题分层成节；**每图有图注**（图 1｜内容+样本量+统计量+方向句）；结论集中一节，**只说到数据支持的程度**

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-key mt-3">

今天的课堂示范：把第9讲认识的 `lung_clinical` 这批病人，从 `read_csv` 一路做成一份 mini 报告，五步，一步不缺

</div>

<!-- notes: 用本讲 lecture16_demo.ipynb 当"工作台范例"（同一批 lung_clinical 数据，地图 row 16 已改）。对照不是贬低工作台。工作台是分析的真实形态，报告是它面向读者的重构。过渡：重构有固定流程，就是五步法。-->

---
layout: section
sectionNumber: 2
sectionTitle: '五步法：读 合 组 图 报告'
sectionTitleEn: 'Five Steps: Read Combine Group Plot Report'
---

---
layout: default
---

# 五步法总览：每一步都对应已学讲次

```mermaid
flowchart LR
    A["读\nread_csv + 四件套\n第9讲"] --> B["合\nmerge\n第10讲"]
    B --> C["组\ngroupby\n第10讲"]
    C --> D["图\nmatplotlib\n第11讲"]
    D --> E["报告\nmarkdown+图注\n本讲"]
```

<v-clicks>

- 五步全部来自第9–15讲，是主线流程的**汇总**。七张速查表就是这套流程的工具索引
- 示范数据 `lung_clinical`（30 例临床）+ `expr_matrix`（28×20 表达），都是前几讲用过的数据

</v-clicks>

<!-- notes: mermaid 五步图。强调"没有新知识"：每个节点最后一行标出该步骤对应的讲次。学生第一次见到全流程拼装，紧张感靠"全是旧知"化解。-->

---
layout: default
---

# 第一步 读：四件套，一次看懂全表

<div class="grid grid-cols-[1fr_1fr] gap-4 items-start">

<div class="min-w-0" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 1.35">

```python
import pandas as pd
clin = pd.read_csv('demo_data/lung_clinical.csv')
clin.shape      # (30, 9)
clin.head()
clin.info()     # 缺失一眼可见
clin.describe()
```

</div>

<div class="min-w-0">

<v-clicks>

- 30 例 × 9 列。`egfr_expr` 缺 1（LC019）、`survival_months` 缺 1（LC016）、`pd_l1_tps` 缺 1（LC028）：**每列恰好缺一人**
- 队列画像一句话：年龄 62.5±9.2 岁，男 16 / 女 14，吸烟 19 例，事件（status=1）17 例

</v-clicks>

</div>

</div>

<div class="grid grid-cols-[1.5fr_1fr] gap-3 items-start mt-2" style="--slidev-code-font-size: 10px; --slidev-code-line-height: 1.15">

<div class="min-w-0">

```text
# clin.shape
(30, 9)

# clin.head()
  patient_id  age sex smoking stage  egfr_expr  pd_l1_tps  survival_months  status
0      LC001   61   M     yes  IIIB       8.52       45.0             18.3       1
1      LC002   55   F      no    II       2.14        5.0             41.2       0
2      LC003   68   M     yes    IV       9.71       80.0              7.6       1
3      LC004   72   M     yes  IIIA       7.88       35.0             24.9       1
4      LC005   49   F      no     I       3.02        1.0             55.8       0

# clin.describe().round(1)
        age  egfr_expr  pd_l1_tps  survival_months  status
count  30.0       29.0       29.0             29.0    30.0
mean   62.5        6.7       41.8             25.5     0.6
std     9.2        2.7       30.9             18.6     0.5
min    46.0        2.1        1.0              2.9     0.0
25%    55.2        4.4       12.0              8.1     0.0
50%    62.5        6.9       40.0             20.7     1.0
75%    69.8        9.0       70.0             41.2     1.0
max    78.0       11.3       90.0             60.1     1.0
```

</div>

<div class="min-w-0">

```text
# clin.info()
<class 'pandas.DataFrame'>
RangeIndex: 30 entries, 0 to 29
Data columns (total 9 columns):
 #   Column           Non-Null Count  Dtype  
---  ------           --------------  -----  
 0   patient_id       30 non-null     str    
 1   age              30 non-null     int64  
 2   sex              30 non-null     str    
 3   smoking          30 non-null     str    
 4   stage            30 non-null     str    
 5   egfr_expr        29 non-null     float64
 6   pd_l1_tps        29 non-null     float64
 7   survival_months  29 non-null     float64
 8   status           30 non-null     int64  
dtypes: float64(3), int64(2), str(4)
memory usage: 2.2 KB
```

</div>

</div>

<!-- notes: 四件套（shape/head/info/describe）在开场原样复用第9讲必掌握页。三处缺失是课程数据为后面留的铺垫（LC019 无 egfr_expr、LC016 无生存期、LC028 无 TPS），每列恰好缺一人，此处只点名，处理留给画图页的 dropna。-->

---
layout: default
---

# 第二步 合：给临床表接上 RNA 表达

```python
expr = pd.read_csv('demo_data/expr_matrix.csv', index_col=0)
rna = expr['EGFR'].rename('egfr_rna').reset_index()
m = clin.merge(rna, on='patient_id', how='left')
```

<div class="grid grid-cols-[1fr_1.35fr] gap-4 items-start">

<div class="min-w-0">

<v-clicks>

- merge 的典型情形：`expr_matrix` 只有 28 人 → **LC003 / LC027 合不上**（`egfr_rna` = NaN）：第10讲 `how='left'` 的原样复用
- 同一基因、两个来源：临床检测值 `egfr_expr`（蛋白层）vs 转录组 `egfr_rna`（mRNA 层）

</v-clicks>

</div>

<div class="min-w-0 overflow-auto rounded-md text-[11px] leading-tight">

```text
# shape: clin (30, 9) → m (30, 10)

# clin.head(3), before merge
  patient_id  egfr_expr
0      LC001       8.52
1      LC002       2.14
2      LC003       9.71

# m, after merge (3 of 10 columns)
  patient_id  egfr_expr  egfr_rna
0      LC001       8.52    117.93
1      LC002       2.14     22.89
2      LC003       9.71       NaN

# patients with no RNA match
['LC003', 'LC027']
```

</div>

</div>

<!-- notes: 合这一步故意选真实会缺的表，27 例两个来源都有（30 减 LC019 临床缺失、LC003/LC027 无 RNA）。追问：how='left' 换成 'inner' 会少几行？答：留 28 行，但 egfr_expr 缺 LC019 仍在。细节：reset_index 后列名继承索引名（patient_id），索引没有名字时才叫 'index'。两个来源测的不是同一层：这句铺垫留给结论页的局限。-->

---
layout: default
---

# 第三步 组：一张表看清三个单调趋势

```python
g = m.groupby('stage').agg(
        n=('patient_id', 'size'),
        surv=('survival_months', 'mean'),
        egfr=('egfr_expr', 'mean'),
        tps=('pd_l1_tps', 'mean'),
    ).reindex(['I', 'II', 'IIIA', 'IIIB', 'IV'])
```

| stage | n | 生存(月) | egfr | TPS |
|---|---|---|---|---|
| I | 3 | 58.2 | 3.1 | 2.0 |
| II | 8 | 43.0 | 4.5 | 15.2 |
| IIIA | 4 | 28.6 | 5.4 | 20.7 |
| IIIB | 6 | 16.2 | 7.6 | 51.3 |
| IV | 9 | 5.9 | 10.0 | 79.2 |

<!-- notes: 实测值（demo_data 冻结数据，n=30 全量分组、NaN 自动跳过）。三个指标同向单调：分期越晚，生存越短、EGFR 越高、PD-L1 越高：一张表就是半个报告结论。reindex 显式排序 = 第12讲 hue_order 同一条规则（分组有自然顺序时显式给顺序）。-->

---
layout: default
density: compact
---

# 第四步 图：一张主图，一张一致性图

<div class="hebmu-columns">

<div>

```python
import matplotlib.pyplot as plt
import numpy as np

v = m.dropna(subset=['egfr_expr', 'survival_months'])

fig, ax = plt.subplots(figsize=(5, 3.5))
ax.scatter(v.egfr_expr, v.survival_months)

xs = np.linspace(
    v.egfr_expr.min(),
    v.egfr_expr.max(),
    50,
)
ax.plot(
    xs,
    -6.24*xs + 67.97,
    '--',
    color='grey',
)
ax.set_xlabel('egfr_expr')
ax.set_ylabel('survival (months)')

m['egfr_expr'].corr(m['egfr_rna'])  # 0.175 (n=27)
```

</div>

<div class="flex flex-col items-center">

<img src="/report/scatter_egfr_survival_reg.png" alt="EGFR 表达 vs 生存月数散点图与回归线（与左侧代码一致）" class="w-full max-h-[16rem] object-contain rounded shadow" />

<v-clicks>

- **主结果**（n=28，r = −0.92）：EGFR 每升高 1，生存期约缩短 6.2 个月：第11讲散点 + 第12讲回归线的原样复用
- **一致性图**（egfr_expr vs egfr_rna，n=27）：r = **0.17**：很弱。这个数字怎么处理？留给"报告"

</v-clicks>

</div>

</div>

<!-- notes: 主散点=第11讲 OO 散点的收官形态、回归线第12讲 regplot（r=-0.92、-6.24x+67.97 全部实测）。一致性 r=0.17 是真实结果，expr_matrix 本来就没有按临床值生成（第13讲"诚实聚类"同源设定）。故意让弱结果出现：报告伦理页要处理它。-->

---
layout: default
---

# 第五步 报告：图注是报告的良心

<div class="hebmu-callout hebmu-callout-key">

**图 1｜EGFR 表达与总生存（n=28，r=−0.92）**：egfr_expr 每升高 1，生存期约缩短 6.2 个月（30 例肺腺癌临床队列）

</div>

<v-clicks>

- 图注公式：**编号 + 内容 + 样本量 + 统计量 + 方向句**：五个都不能少
- 结论节写三句：主结果（强，r=−0.92）；次要发现（蛋白层与 mRNA 层 EGFR 一致性弱，r=0.17）；局限（小样本 n=30；两个 EGFR 来源测的不是同一层）
- 弱结果**如实写**，不是失败：读者知道边界在哪，报告才可信

</v-clicks>

<!-- notes: 报告伦理（思政点）：r=0.17 不隐瞒、不粉饰，写进局限。图注公式让学生当场检查 P12 两张图，主图的图注五要素齐不齐？预告：capstone 评分表里图注占分。-->

---
layout: break
breakMinutes: 10
---

# 课间休息

**五步示范已完成：下一节发布 capstone 任务**

---
layout: section
sectionNumber: 3
sectionTitle: 'Jupyter 报告工程'
sectionTitleEn: 'Report Engineering in Jupyter'
---

---
layout: default
---

# 结构：报告骨架四段

```markdown
# EGFR 表达与肺腺癌生存期的关系
## 背景      为什么做：EGFR 是治疗靶点，分期是现有标准
## 数据      30 例临床 + 28 例 RNA；缺失两人如何处理
## 分析      主结果 + 一致性检查（图表按序编号）
## 结论与局限  三句话结论 + 边界如实说明
```

<v-clicks>

- 一级标题 = 报告题；二级标题 = 节。临床读者先看**结论**：结论放最后一节，但要写得最清楚
- 图放在"分析"节内，**内联输出 + 独立图注 cell**：重跑后图与图注不脱节

</v-clicks>

<!-- notes: 四段骨架直接抄进 capstone 任务单。r4ds communicate 章的报告结构（教师备课参考，ND 协议只作结构参考不改写）对应到 Jupyter 就是这四段。追问：为什么结论不放最前？学术报告惯例 vs 商业报告差异，简要提及。-->

---
layout: default
---

# 样式：rcParams 一处设置，全报告统一

```python
import matplotlib as mpl
mpl.rcParams['figure.dpi'] = 120
mpl.rcParams['axes.titlesize'] = 12
mpl.rcParams['axes.labelsize'] = 11
mpl.rcParams['axes.spines.top'] = False
mpl.rcParams['axes.spines.right'] = False
```

<v-clicks>

- `rcParams` = matplotlib 的**全局默认表**：报告开头设一次，后面每张图自动继承
- 报告规范：所有图同一字号、同一去边风格：读者眼里"这是一个人做的图"
- 这就是 R 里 `theme_set()` 的对应写法（样式一章：第11讲 OO 式精修的"批处理版"）

</v-clicks>

<!-- notes: rcParams 与 R theme_set/ggplot theme 的对照是速查表第8张素材（无第8张，汇总页统一整理）。演示：设置前后各画一次散点，肉眼对比。提醒：rcParams 是全局的，课堂 notebook 里改了会影响后面所有图，所以放报告开头，一次定型。-->

---
layout: default
---

# 魔法命令与 shell：App B 的三个常用功能

<v-clicks>

- `%timeit`：第10讲性能实测用过，报告里给关键步骤附运行时间
- `%run 分析函数.py`：把函数文件挂进 notebook，报告更短、函数可复用
- `!命令`：在 notebook 里调用 shell：`!ls demo_data/`、`!pip list | grep plotly`（Windows 课堂对应 `!dir`、`findstr`）

</v-clicks>

<div v-click>

```python
%run demo_data/verify_deg_results.py   # 数据校验脚本挂进来
```

</div>

<div class="hebmu-callout hebmu-callout-check mt-3" v-click>

魔法命令是 IPython 层的（App B），`!` 是 shell 层的：两者都在 notebook 里原位运行

</div>

<!-- notes: App B（IPython 系统与魔法命令）是地图 row 16 的指定锚。%timeit 回顾第10讲；%run 演示挂 verify_deg_results.py（capstone 可复现证据：校验脚本可跑）。! 只演示 ls 和 pip list：不做高阶 shell。-->

---
layout: default
---

# 交付链：一条命令，notebook → HTML

```bash
jupyter nbconvert --to html mini_report.ipynb
```

<v-clicks>

- 输出自包含 HTML：图已内联，**断网可开**：第14讲的交付规范原样复用
- capstone 交两样：`.ipynb`（可重跑的证据）+ `.html`（可阅读的成品）
- R 对照一行：R Markdown 的 `render()` 与 Python 的 `nbconvert --to html` 都把代码、文字和输出合成一份文档，函数和工具链不同

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

**可复现交付 = notebook（过程）+ HTML（成品）**：这就是课程说的"能重跑、能看懂、能用"

</div>

<!-- notes: nbconvert 是本讲唯一的"新命令"，但它只是 shell 一行。演示现场跑一次（课前跑好留 HTML 备份）。两个文件都要交，这是 capstone 硬要求：作业页会重申。-->

---
layout: section
sectionNumber: 4
sectionTitle: 'capstone 发布'
sectionTitleEn: 'Capstone Brief'
---

---
layout: default
---

# capstone 任务：数据集菜单 4 选 1

| 数据集 | 你熟悉的素材 | 顺手可用的图型 |
|---|---|---|
| `lung_clinical` | 30 例临床（第9/11讲） | 散点+回归、箱线、分组摘要 |
| `expr_matrix` | 28×20 表达矩阵（第12/13讲） | 热图、clustermap、小提琴 |
| `deg_results.csv` + `gene_positions.csv` | 400 基因 DE + 坐标（第14/15讲） | 火山图、曼哈顿图 |
| `egfr_mrna.fasta` + 8 物种蛋白 | 序列包（第15讲） | GC 滑窗曲线、序列标识图 |

<v-clicks>

- 任务：选一个数据集，按五步法完整练习一次，交 **`.ipynb` + `.html`**
- 截止 **2026-12-31**。文件名 `capstone_姓名_数据集名`

</v-clicks>

<!-- notes: 菜单=课程全部冻结数据集（都有校验脚本/生成脚本）。难度天然分层：lung_clinical 最熟；序列包自由度最大（GC+logo）。跨数据集合并（如 clinical+DEG）是加分项，量表页讲。课堂上当场选定，可不选（回家想好，12-31 交）。-->

---
layout: default
---

# 评分量表：五步分项计分（100 分）

| 步骤 | 分 | 评分点 |
|---|---|---|
| 读 | 15 | 数据加载 + 四件套 + 缺失情况交代 |
| 合 | 20 | 至少一次 merge / 派生列；NaN 处理有交代 |
| 组 | 20 | groupby / pivot 一张汇总表；顺序显式给出 |
| 图 | 30 | 主图 + 五要素图注；rcParams 样式统一；图型选对 |
| 报告 | 15 | 四段骨架；结论只说到数据支持的程度；局限如实 |

<v-clicks>

- 合格线 **60 分**。加分项（每项 +5，封顶 100）：交互图（plotly）、跨数据集合并、`%run` 挂校验脚本

</v-clicks>

<!-- notes: 量表=五步法直接翻译（读15/合20/组20/图30/报告15）。图占30分：主图质量+图注完整是最大分差来源。加分项全是课上教过的、不需要新知识的操作。量表已发任务单（assessments/capstone/）。-->

---
layout: default
---

# 只留一张图：回应预习提出的问题

<v-clicks>

- 上讲预习问：**如果只能给临床医生留一张图，你留哪张？**
- 主图选择三原则：**信息密度**（一图多变量）、**读者可解读**（医生一眼懂）、**结论可验证**（图注含统计量）
- 示范报告的选择：EGFR↔生存散点（两变量 + 拟合线 + r）胜过分期箱线（单变量、无统计量）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

答案不唯一，**图注与结论的自洽**才是评分点：你选的图，必须能推出你写的结论

</div>

<!-- notes: 回应第15讲预习提出的问题（举手讨论 2 分钟，请两位说理由）。预期答案分布：散点（图上可读出精确值）、热图（概览）、曼哈顿（全景）：各有道理。对应目标：图是论点，不是装饰。-->

---
layout: section
sectionNumber: 5
sectionTitle: 'R 对照、七表汇总与复习指引'
sectionTitleEn: 'R, Seven Sheets, and Review'
---

---
layout: default
---

# R 对照：R Markdown 与 Jupyter 的报告流程

| | R 世界 | Python 世界 |
|---|---|---|
| 可重复报告 | R Markdown / Quarto | Jupyter notebook + nbconvert |
| 一次导出 | `render()` | `nbconvert --to html` |
| 统一样式 | `theme_set()` | `rcParams` |
| 结构参考 | r4ds `communicate` 章 | 本讲四段骨架 |

<v-clicks>

- 思想同源：**文学式编程**（literate programming），代码与叙述写在同一个文件里
- 前 8 讲（R）没讲 R Markdown，可重复报告这条线由本讲补齐：前后两部分在第16讲汇合

</v-clicks>

<!-- notes: R 对照小结（速查表系列的传统模块）。render/nbconvert、theme_set/rcParams 两组对照都是前讲的旧知换名。communicate 章是 ND 协议，只作结构参考，不引用原文。-->

---
layout: default
---

# 课堂小测（快问快答）

<v-clicks>

**Q1**（ThinkPy ch11 · 元组解包）

```python
a, b = 1, 2
a, b = b, a
```
结果？　A. 报错　B. 语法错　C. `a`=1, `b`=2　D. `a`=2, `b`=1

**Q2**　list 与 tuple 的主要区别？

**Q3**　为什么 list 不能作字典的键？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-3" v-click>

**D**：右侧先打包成元组再解包，交换两行即可完成 ｜ list 可变，tuple 不可变 ｜ list 可变 → 不可哈希 → 不能作键（Q2/Q3 与第13讲热身同概念，期末二选一）

</div>

<!-- notes: 三题全是综合复习（题库第16讲，MIT 题库译写）。Q1 衔接：报告代码里交换/多返回值写法。Q2/Q3 期末组卷时二选一。限时 2 分钟，公布答案后，各用一句话关联到对应讲次。-->

---
layout: default
---

# 七张速查表汇总：期末复习的工具索引

| 讲 | 速查表 | 查什么 |
|---|---|---|
| 9 | R ↔ Python | 基础语法、pandas 入门、四件套 |
| 10 | R ↔ Pandas | groupby、merge、长宽转换 |
| 11 | ggplot2 ↔ matplotlib | 图形语法 → pyplot 对应 |
| 12 | 三方表 | matplotlib / seaborn / ggplot2 选型 |
| 13 | pheatmap ↔ clustermap | 热图与聚类参数 |
| 14 | 全家族（第 6 张） | 四家选型（+plotly.express） |
| 15 | 全家族（第 7 张·序列版） | 序列与基因组图型 |

<!-- notes: 汇总页=目录不是合并（七张表合不进一屏）。用法：复习先查这里定位"哪张表"，再翻对应讲次。期末复习指引下一页展开。-->

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**读 合 组 图 报告：把八讲旧知装进一份可复现的交付**

</div>

<v-clicks>

1. **两次问题收官**：为什么学 → 为什么还要学第二门 → 为什么交付报告：分析不被看见就等于没有发生
2. **五步法**：每步对应已学讲次：四件套、merge、groupby、matplotlib、图注
3. **报告工程**：rcParams 一处定型；`nbconvert --to html` 一条命令交付
4. **报告伦理**：r=0.17 的弱一致性如实写进局限：只说到数据支持的程度
5. **capstone 发布**：菜单 4 选 1，量表 100 分，**2026-12-31** 交

</v-clicks>

<div v-click class="mt-4">

本讲之后没有新课：**期末考试范围 = slides**。capstone 交完，课程走完完整流程

</div>

<!-- notes: 五点对应学习目标 K×2+A×2+T×2。带走一句话：报告伦理就是只说到数据支持的程度。第9讲四件套、第10讲 merge/groupby、第11讲散点+第12讲回归线、第14讲交付规范，四条铺垫全部落实。-->

---
layout: default
---

# capstone 提交（= 本讲作业）

<v-clicks>

- 交 `.ipynb` + `.html` 各一份。文件名 `capstone_姓名_数据集名`
- 评分量表见第 22 页：读 15 / 合 20 / 组 20 / 图 30 / 报告 15，合格线 60
- 引用规范：代码改编自书/题库（MIT）写一句出处；思路参考文档写 URL：**报告伦理从引用开始**
- 截止 **2026-12-31**。逾期按平时作业规则扣分

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-procedure mt-3">

动手顺序建议：先跑通示范 notebook（lecture16_demo）→ 换数据集重做"读" → 改图改结论 → `nbconvert` 出 HTML → 自查量表五项再提交

</div>

<!-- notes: 引用规范与课程版权规范一致（书正文非开放协议→短引用+出处；代码 MIT→可改编需署名）。示范 notebook 就是模板，换数据集 = 换 read_csv 的文件名开始。-->

---
layout: default
---

# 期末复习指引

<v-clicks>

- **考试范围 = slides**（第9–16讲 + 前 8 讲（R）要点）：每讲**总结页** + 七张速查表是骨架
- 三遍复习法：一过速查表（工具选型）→ 二过总结页（概念与要点）→ 三重做每讲课堂热身与随堂小测题
- capstone 本身就是最好的复习：五步法按步骤完整练习一次，胜过重读三遍 slides

</v-clicks>

<div v-click class="hebmu-callout hebmu-callout-key mt-3">

祝考试顺利：绘图工具会更替，**"读数据→出图→可复现交付"的流程不变**

</div>

<!-- notes: 复习路径三遍法可直接抄。课堂热身与随堂小测均已与期末卷查重、无重合题面，可放心让学生反复练习。最后一句 = 课程主线（第1讲"绘图工具会更替，流程不变"的最终版）。-->

---
layout: end
endMessage: '谢谢聆听'
endMessageEn: 'Thank You'
---
