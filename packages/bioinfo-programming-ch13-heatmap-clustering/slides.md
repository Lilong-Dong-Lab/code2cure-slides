---
theme: hebmu
title: 第十三讲 生物信息学专用绘图：热图与聚类
info: |
  生物信息学应用语言课程：第十三讲
  热图与层次聚类 (Heatmap & Hierarchical Clustering)
  河北医科大学 · 生物信息学专业
layout: cover
coverAuthor: '董立龙'
coverDate: '2026-12-03'
courseName: '生物信息学应用语言'
courseNameEn: 'The Languages in Bioinformatics'
sessionNumber: 13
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
exportFilename: ch13-heatmap-clustering
---

# 第十三讲 生物信息学专用绘图：热图与聚类
## Heatmap & Hierarchical Clustering

---
layout: default
---

# 本讲学习目标 Learning Objectives

**Knowledge**
- 说出热图在生信中的角色：表达矩阵的"一图概览"（n×m 个数一屏看完）
- 解释层次聚类三要素：**距离**（euclidean/correlation）× **连接法**（single/complete/average/ward）× **标准化**
- 复述 clustermap 四块结构：行树 + 列树 + 热图 + 色条

**Ability**
- 用第10讲的 Z-score 公式标准化表达矩阵，配对发散色板绘制热图
- 用 `scipy` 的 `linkage → dendrogram → fcluster` 亲手拆解聚类并切簇
- 用 `clustermap(method=, metric=, row_colors=)` 画带注释色条的聚类热图，并与 R `pheatmap` 逐项对照

**Thinking**
- ☆ 无监督原则：聚类不承诺生物学意义，参数（method/metric/标准化）必须写进图注
- 参数敏感：同一数据换参数树就变，"看图先看参数"

<!-- notes: 前测举手调查：预习扫过 clustermap 文档参数名的举手？记得第10讲 Z-score 公式的举手？第12讲那页 4×4 相关矩阵还有印象的举手？开场呼应第12讲铺垫页"今天只需先行了解"。-->

---
layout: table-of-contents
contentTitle: '目录 | Contents'
contentItems:
  - 为什么要热图：生信论文的标配图
  - 表达矩阵：从 4×4 到 28×20
  - 标准化：Z-score 本讲落实
  - 层次聚类：距离、连接与树状图
  - clustermap 全参数实战
  - R 对照、总结与作业
---

<!-- notes: 六个模块。主线一句话：上一讲 4×4 的相关矩阵热图，今天放大成 28×20 的表达矩阵，但直接画会对比失效，先标准化、再聚类，才是生信论文里那张标准图。-->

---
layout: section
sectionNumber: 1
sectionTitle: '为什么要热图'
sectionTitleEn: 'Why Heatmaps'
---

---
layout: default
---

# 热图：表达矩阵的一图概览

<v-clicks>

- 生信核心数据是**矩阵**：基因 × 样本，动辄几千行，表格看不过来
- 热图 (heatmap)：把每个格子里的**数值变成颜色**，n×m 个数一屏看完
- 生信论文标配：表达谱聚类热图 = 数据概览的第一张图（TCGA/GEO 论文几乎必有）
- 本讲数据：28 患者 × 20 基因 = **560 个数**，热图一屏看完（2 万基因的全转录组同理放大）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

第12讲我们看过 **4×4** 的**相关矩阵**热图；今天把同一套参数用到真正的**表达矩阵**上

</div>

<!-- notes: 热图的"热"来自物理学温度场比喻：数值高=热色。"一图概览"就是热图要干的事，不追求精确读数，追求模式一眼可见。精确数值交给 annot 或交互图（第14讲铺垫）。-->

---
layout: default
hideFrame: true
density: compact
---

# 回顾：你已经会的 heatmap

<div class="hebmu-columns">

<div>

```python
# 第12讲：4×4 相关矩阵热图
vars4 = ['age', 'egfr_expr',
         'pd_l1_tps', 'survival_months']
corr = lung[vars4].corr()
sns.heatmap(corr, annot=True, fmt='.2f',
            cmap='vlag', vmin=-1, vmax=1, center=0)
```

<v-clicks>

- `sns.heatmap(矩阵)` 直接以 DataFrame 为输入：行列标签自动带上
- 发散色三件套：`cmap='vlag'` + `vmin/vmax` + `center=0`（相关系数 −1~1，色带两侧对称才不误导）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

新问题：**表达矩阵** TPM 范围 **0.18 – 455.95**，`center` 和 `vmin/vmax` 还好使吗？

</div>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

⚠️ **相关矩阵**天生 −1~1 对称。表达矩阵**量级悬殊**，直接套用会对比失效，下一节现场演示

</div>

</div>

<div class="flex flex-col items-center">

<img src="/heatmap/heatmap_corr_four_vars.png" alt="四变量相关矩阵热图，红蓝发散配色，格内标注相关系数（与左侧代码一致）" class="w-full h-[19rem] object-contain rounded shadow" />

</div>

</div>

<!-- notes: 快速回顾页，2分钟。annot/fmt/vlag/center 在第12讲都讲过，这里只回顾。抛出"455.95"这个具体数字作为对照锚点，下一页现场演示出错。-->

---
layout: section
sectionNumber: 2
sectionTitle: '表达矩阵'
sectionTitleEn: 'The Expression Matrix'
---

---
layout: default
hideFrame: true
density: compact
---

# 认识数据：20 个肺癌驱动基因 (driver genes)

<div class="hebmu-columns">

<div>

```python
expr = pd.read_csv('demo_data/expr_matrix.csv',
                   index_col='patient_id')
print(expr.shape)          # (28, 20)
```

<v-clicks>

- 行 = 患者（28 例；**LC003/LC027** 因数据缺失未入矩阵），列 = **20 个肺癌相关基因**（EGFR/KRAS/ALK/TP53…）
- 实测量级悬殊：TP53 均值 **128.3**、CTNNB1 **93.5**，而 ALK 只有 **3.14**，量级差约 **41 倍**（实测 40.8）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

记住"**量级差约 41 倍**"这个数。下一页它会让热图当场对比失效

</div>

</div>

<div>

<div class="text-xs [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap [&_table]:w-full">

| patient_id | EGFR | KRAS | ALK | TP53 | … |
|---|---:|---:|---:|---:|---|
| LC001 | 117.93 | 4.84 | 1.95 | 16.09 | … |
| LC002 | 22.89 | 15.81 | 10.78 | 46.02 | … |
| LC004 | 73.30 | 32.11 | 4.33 | 73.79 | … |
| LC005 | 28.73 | 17.48 | 1.79 | **349.39** | … |
| ⋮ | | | | | |

</div>

</div>

</div>

<!-- notes: 右表数值来自 demo_data/expr_matrix.csv 实测截取。20基因=肺癌驱动/标志物清单：EGFR/KRAS/ALK/ROS1/RET 突变轴，TP53/STK11/KEAP1 共突变轴。LC003/LC027 缺什么不用展开，一句"数据质量筛选后未入矩阵"即可。-->

---
layout: default
hideFrame: true
density: compact
---

# 现场演示出错：直接 heatmap 原始 TPM

<div class="hebmu-columns">

<div>

```python
sns.heatmap(expr, cmap='YlGnBu')   # 什么都不调，直接画
```

<v-clicks>

- 现象：色阶被 **CTNNB1**（最大 **455.95**）和 **TP53**（最大 **442.82**）两列**拉爆**，其余基因大多挤在同一档浅色里
- 颜色映射是**全局**的，量级不一时，大数值列独占整条色带
- 追问：手动 `vmin/vmax` 限幅行不行？→ 能看清高值区，但**基因之间仍不可比**，治标不治本

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

⚠️ 这不是画图 bug，是数据没准备好：解法不是换色板，是**标准化**

</div>

</div>

<div class="flex flex-col items-center">

<img src="/heatmap/heatmap_raw_tpm.png" alt="原始 TPM 表达矩阵热图，高表达基因独占色阶（与左侧代码一致）" class="w-full h-[26rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3 w-full" v-click>

第12讲要点是「长表给 seaborn 画」。这张热图要不要先 `melt`？

</div>

</div>

</div>

<!-- notes: 先看对比失效现象，再问要不要 melt。要点来自第12讲：长表给 hue/x/y；heatmap 以宽矩阵为输入，格子即色块。现场跑 heatmap(expr)，让学生说"你看到了什么"，大多数人只能指出两列深（TP53、CTNNB1）。追问 vmin/vmax 的两难（保高值失对比）要停 10 秒。对比失效的体验是标准化的动机，别急着给答案。-->

---
layout: section
sectionNumber: 3
sectionTitle: '标准化'
sectionTitleEn: 'Standardization'
---

---
layout: default
hideFrame: true
density: compact
---

# Z-score：本讲落实

<div class="hebmu-columns">

<div>

```python
# 第10讲的公式，本讲正式使用：按基因（列）标准化
z = (expr - expr.mean()) / expr.std()
# z 有正有负 → 发散色 + center=0
sns.heatmap(z, cmap='vlag', center=0)
```

<v-clicks>

- **按基因标准化**：z = (x−μ)/σ：「该患者 EGFR 相对它自身均值高几个标准差」
- 要点：**基因各自归一，列间才能比较**，消除的是量级，保留的是模式
- z 有正有负 → cmap 必须**发散色** + `center=0`（红 = 高于自身均值，蓝 = 低于）
- seaborn 一行版：`clustermap(expr, z_score=1)` 直接按基因（列）标准化，不必先手算 z；`clustermap(expr, standard_scale=1)` 则是 min-max 缩放到 0–1

</v-clicks>

</div>

<div class="flex flex-col items-center">

<img src="/heatmap/heatmap_zscore.png" alt="按基因 Z-score 标准化后的表达热图，发散色以 0 为中心（与左侧代码一致）" class="w-full h-[26rem] object-contain rounded shadow" />

<div class="hebmu-callout hebmu-callout-key mt-3 w-full" v-click>

回顾第12讲铺垫：这就是那个 z 矩阵，本讲正式使用

</div>

</div>

</div>

<!-- notes: 呼应第10讲 z-score 页：同一公式第三次出现（第10讲引入、第12讲铺垫、本讲落实）。ddof 说明一句即可：pandas .std() 是 ddof=1（样本标准差），seaborn 内置 z_score 用 ddof=0，数值差约 2%，视觉无差，课程统一用第10讲公式。z 范围右偏（高表达基因有极端样本），发散色以 0 为中心依然正确。-->

---
layout: default
---

# 色板选取规则：发散、顺序与色盲友好

<div class="hebmu-columns">

<div>

<v-clicks>

- **发散色**（vlag / RdBu_r）：数值有正负中心（z-score、相关系数），必配 `center`
- **顺序色**（YlGnBu / Blues）：只有单向大小（原始 TPM、计数），无中心可言
- **色盲友好**：首选 viridis/cividis 家族，红绿并置对色盲读者很不友好（约 8% 男性）
- ☆ 黑白打印测试：色板转灰度后仍能分档（亮度有梯度）才够格进论文

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

☆ 可视化伦理：色板不是为了好看，是为了让读者**读对**

</div>

</div>

<div class="flex flex-col items-center">

<img src="/heatmap/colormap_ladder.png" alt="六个色板的色阶对照：左列彩色，右列灰度。发散色 vlag、RdBu_r，顺序色 YlGnBu、Blues，色盲友好 viridis、cividis" class="w-full h-[26rem] object-contain rounded shadow" />

</div>

</div>

<!-- notes: 思政呼应第3/4讲的残差图与截断y轴。热图是色板误用重灾区：论文审图人第一眼看的就是"色板配没配对数据类型"。8% 男性红绿色盲：一个30人班级平均2个多，不是小概率。前8讲配色只到RColorBrewer/rainbow（第4讲）；pheatmap 的 colorRampPalette 发散色写法在 R 对照页再见（拓展）。-->

---
layout: section
sectionNumber: 4
sectionTitle: '层次聚类'
sectionTitleEn: 'Hierarchical Clustering'
---

---
layout: default
---

# 层次聚类的直观理解：自底向上聚簇

<v-clicks>

- 热图的行列顺序谁决定？→ **层次聚类**（hierarchical clustering）把"相似"的排在一起
- 回顾前8讲（第7讲）：`kmeans` 把 iris 聚成 3 类、再与 Species 对照。今天流程一样：**标准化 → 聚类 → 与已知标签对照**；算法换成层次聚类，数据换成表达矩阵
- 层次聚类分两个方向：**凝聚式**（agglomerative，自底向上）与**分裂式**（divisive，自顶向下）
  - 凝聚式：每个点自成一簇 → 每步合并**最近**的两簇 → 直到剩一棵树（本讲只教这一种）
  - 分裂式：从所有点同在一簇开始，逐步拆分（本讲不展开）
- **树状图**（dendrogram）是层次聚类的输出图：分枝高度 = **合并时的距离**，越晚合并越不相似
- **"切树"**：指定 k（或横切一刀）→ 得到 k 个簇

</v-clicks>

<div v-click>

```python
# R 对照：hclust(dist(x), method=) + cutree(k=)
# dist()/cutree 同为前8讲见过的函数；同一棵树，换了语言
```

</div>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

行树聚**患者**（表达谱相似的分在一起），列树聚**基因**（共表达的在一起），一次性同时解答两个生物学问题

</div>

<!-- notes: 回顾第12讲思考题（行聚类列聚类各答什么问题），现在正式回答。回顾第7讲：kmeans聚iris是学生唯一一次聚类经验，流程（标准化→聚类→对照标签）直接迁移。强调"热图+聚类"是配套流程：论文里的聚类热图=层次聚类重新排好的矩阵。凝聚式 vs 分裂式一句话带过（本课只教凝聚式；前8讲第7讲教过KMeans，另一家族，不展开）。-->

---
layout: default
---

# 层次聚类的三个参数：距离、连接法、切树（k）

| 步骤 | 问它什么 | R 工具 | 下面哪页讲 |
|---|---|---|---|
| **1. 距离** | 两个基因有多远？ | `dist(x, method=)` | 距离怎么量 |
| **2. 连接法** | 两个群之间怎么算远近？ | `hclust(..., method=)` | 连接法 |
| **3. 切树** | 在哪一刀分成 k 组？ | `cutree(k=)` | 切树 |

本讲只教**凝聚式**（自底向上）：每步合并最近的两簇，直到剩一棵树。三个参数各管一步，下面按照这个步骤顺序来。

<!-- notes: 总览页，先给总览再进细节。学生看完表格要能说出：距离决定"谁先跟谁近"，连接法决定"群与群怎么比"，切树决定"最后分几组"。三个参数任何一个换，结果都可能变（后面 correlation 换邻居就是第1个旋钮）。-->

---
layout: default
---

# 距离怎么量：euclidean vs correlation

- 大家在第5讲 `dist()` 里见过距离方法概览：euclidean / manhattan / maximum / canberra / binary / minkowski；今天生信最常用的两个：

| | euclidean（欧氏） | correlation（相关） |
|---|---|---|
| 公式 | 逐点算差再求总 | 距离 = 1 − r |
| 敏感于 | **幅度**：表达高低直接进距离 | **形状**：只看起伏是否同步，不管高低 |
| 选它找 | "同高同低"的共表达基因 | "同步起伏但幅度不同"的基因 |

<div class="hebmu-callout hebmu-callout-key mt-3">

没有唯一正确的距离，只有**写进图注**的距离。euclidean：0 = 完全相同，无固定上限，数值随数据单位变化；correlation（1−r）：完全同步 r=1 → 0，反相关 r=−1 → 2

</div>

<!-- notes: 1−r 直觉：把两条表达曲线当两条"形状"，r=1 形状全同。scipy pdist(metric='correlation') 就是这个定义。NRAS/DDR2 换邻居的实测结果：euclidean 下 NRAS/DDR2 跟 KRAS 组，correlation 下跟 ALK/BRAF/KEAP1 组，19页会展示名单。-->

---
layout: default
---

# 连接法（linkage）：簇与簇的距离怎么算

| 连接法 | 簇间距离 | 特点 | 风险 |
|---|---|---|---|
| **single** | 最近点对 | 链式反应（chaining） | 拉出"细长蛇形簇" |
| **complete** | 最远点对 | 紧凑球形簇 | 容易切碎 |
| **average** | 全对平均 | 折中（**seaborn 默认**） | 常出"单人簇" |
| **ward** | 合并后方差增量 | 簇大小均衡，**生信常用** | **只能配欧氏距离**（其他三种可配任何距离） |

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

默认值不同：**seaborn clustermap 默认 average；R pheatmap 默认 complete**，同一数据两棵树！

</div>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

⚠️ 下一节实测：默认 average 在本数据会产出**两个单人簇**，看图先看参数

</div>

<!-- notes: 这张表是"报告参数"规范的理论基础。ward 的数学=合并后组内方差增量最小，只在欧氏距离下有定义；scipy 传其他 metric 不报错但结果无意义，后面 cophenet 页有实测教训。single 链式：最邻近扩张，微生物聚类常用反而合适。pheatmap（前8讲未讲，对照页定位为拓展）默认 complete+欧氏，seaborn 默认 average+欧氏，两个库"标准答案"都不同，是翻译题考点。-->

---
layout: default
---

# 亲手拆 linkage：4 列数字读懂合并过程

```python
from scipy.cluster.hierarchy import linkage, dendrogram, fcluster
# z = (expr - expr.mean()) / expr.std()   ← 第11页的 z-score 矩阵
L = linkage(z, method='ward')      # 对 28 个患者（行）聚类
print(L[:5])                       # 每行 = 一次合并
```

| 簇i | 簇j | 合并距离（d） | 新簇成员数 |
|---|---|---|---|
| 17 | 19 | **2.18** | 2 ← **LC019 + LC021（两例 IV 期！）** |
| 8 | 16 | 2.61 | 2 |
| 6 | 20 | 2.86 | 2 |
| 9 | 21 | 3.57 | 2 |
| 28 | 29 | 3.77 | 4 ← 行号 ≥ 28 的都是"合成簇" |

<v-clicks>

- 第一行：LC019 与 LC021 全表最相似（d=2.18）；最后一次合并 d=**10.67**（树的高度）
- 编号规则：**0–27** 是原始患者；**≥28** 是合成簇，第 0 行创建 28，第 1 行创建 29，依此类推
- `dendrogram(L, labels=expr.index)` 画树；`fcluster(L, 3, criterion='maxclust')` 切 k=3
</v-clicks>

<!-- notes: 行号规则：0~27=原始患者（0起），≥28=合并出的新簇（28=第1个新簇）。LC019/LC021 两例IV期最先合并，第24页 row_colors 会再次用到这个信号。criterion='maxclust'：按"最多k个簇"切。现场跑 dendrogram 让学生指着说"哪两个人最先合并"。-->

---
layout: default
density: compact
---

# 切树（cutree）：20 个基因分三组

<div class="hebmu-columns">

<div>

```python
# 对基因（列）聚类：转置！
Lg = linkage(z.T, method='ward')
gene_lab = fcluster(Lg, 3, criterion='maxclust')
gene_s = pd.Series(gene_lab,
                   index=expr.columns)  # 基因 → 组号
for g in [1, 2, 3]:
    print(g, list(gene_s[gene_s == g].index))
```

<div v-click>

```text
1 ['EGFR', 'TP53', 'MET', 'PIK3CA', 'STK11',
   'MAP2K1', 'RIT1']
2 ['ALK', 'BRAF', 'KEAP1']
3 ['KRAS', 'ROS1', 'RET', 'ERBB2', 'NRAS',
   'DDR2', 'CTNNB1', 'SMARCA4', 'CDKN2A', 'NFE2L2']
```

</div>

<v-clicks>

- 换 correlation 距离（见「距离怎么量」页）：ALK/BRAF/KEAP1 仍同簇，但 **NRAS/DDR2 被换进低表达组**，距离选择改变邻居

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

组 1/组 2 的生物学讲得通（驱动基因高表达 vs 低表达受体），但这是**你的解读**，不是聚类保证的

</div>

</div>

<div>

**z**：每行一个患者（linkage 看行）

| patient | EGFR | TP53 | ALK |
|---|---|---|---|
| LC001 | 1.2 | −0.3 | 0.5 |
| LC002 | −0.8 | 0.9 | −1.1 |
| LC004 | 0.4 | −0.6 | 0.2 |

**z.T**：每行一个基因（linkage 看行）

| gene | LC001 | LC002 | LC004 |
|---|---|---|---|
| EGFR | 1.2 | −0.8 | 0.4 |
| TP53 | −0.3 | 0.9 | −0.6 |
| ALK | 0.5 | −1.1 | 0.2 |

<div class="hebmu-source text-center">示意数据（3 患者 × 3 基因），非真实值</div>

</div>

</div>

<!-- notes: z.T 转置是基因聚类的关键动作：scipy 永远对"行"聚类。组2 的 KEAP1 属于 KEAP1/NRF2 通路，低表达与 KEAP1 突变轴一致，但强调解读原则。NRAS/DDR2 换组是距离页铺垫的落实：形状聚类里它们起伏模式更像低表达组。-->

---
layout: default
---

# 树状图质量评价：cophenet 与报告规范

| method + metric | cophenet | 簇形态（k=3） |
|---|---|---|
| **average + euclidean**（seaborn 默认） | **0.856** | 26 人 + 2 个单人簇 |
| single + euclidean | 0.825 | （链式，参考） |
| **complete + euclidean**（pheatmap 默认） | 0.785 | 2 + 3 + 23 |
| **ward + euclidean**（生信常用） | 0.721 | 3 + 2 + 23 |
| average + correlation | 0.602 | 均衡 14 + 9 + 5 |

<div class="hebmu-source">数值来源：`lecture13_demo.ipynb` 的「cophenet 排名」代码单元（`pdist` → `linkage` → `scipy.cluster.hierarchy.cophenet`）</div>

<v-clicks>

- cophenet 相关系数：衡量树上的距离与原始距离的一致程度（1 为完美），可作为选树的参考指标之一
- 注意：`ward + correlation` 在 scipy 中**不报错，但结果无效**（Ward 法只适用于欧氏距离）。软件不会替你把关，检查要靠自己

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

☆ 报告规范：图注必须写 **method + metric + 标准化**。审稿人的第一问就是这三个指标

</div>

<!-- notes: cophenet 高≠生物学好，只说明树忠实于原距离。本数据 average+euclidean 保真最高却产单人簇：保真与可读性的权衡，没有免费午餐。ward+correlation (0.556) 作为"无效组合"反例提一句。表格里三种"默认值"（seaborn/pheatmap/生信习惯）都出现了，为 R 对照页和翻译题做铺垫。-->

---
layout: section
sectionNumber: 5
sectionTitle: 'clustermap 实战'
sectionTitleEn: 'clustermap in Action'
---

---
layout: default
hideFrame: true
density: compact
---

# clustermap 首次运行：四块结构

<div class="hebmu-columns">

<div>

```python
sns.clustermap(
    z,
    cmap='vlag',
    center=0,
    figsize=(7, 6),
    method='average',     # 默认值，连接法
    metric='euclidean',   # 默认值，距离
)
```

<v-clicks>

- 一行代码自动排出四个部分：**行树、列树、热图主体、色条**（colorbar）
- 行树对**患者**（z 的行）聚类，列树对**基因**（z 的列）聚类；若某一侧不需要聚类，设 `row_cluster=False` 或 `col_cluster=False`
- 返回 ClusterGrid 对象（整图级）。精细调整用 `g.ax_heatmap`，保存整图用 `g.savefig()`

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

两个默认值记住：**average + euclidean**，它们决定你第一眼看到什么（树状图所占版面比例，用 `dendrogram_ratio=` 调）

</div>

</div>

<div class="flex flex-col items-center">

<img src="/heatmap/clustermap_default_average.png" alt="默认 average+euclidean 的 clustermap，行树列树热图色条四块结构（与左侧代码一致）" class="w-full h-[21rem] object-contain rounded shadow" />

</div>

</div>

<!-- notes: 第12讲铺垫页的代码本讲正式讲解。figure 级函数第二次介绍（jointplot/catplot 之后），ClusterGrid 的精修与 FacetGrid 同款逻辑：g.ax_heatmap 等属性访问。现场指着图说四块结构。-->

---
layout: default
---

# 实测：默认 vs ward，同一数据两棵树

- **默认**（average + euclidean）：k=3 → **26 人大簇 + LC005、LC014 两个单人簇**（cophenet 0.856 最高）
- **ward + euclidean**：k=3 → 3 人簇 {LC017, LC025, LC026} + 2 人簇 {LC014, LC029} + 23 人簇
- 两棵树的行顺序、簇构成完全不同。**没有谁"对"，只有参数不同**

<div class="hebmu-callout hebmu-callout-warning mt-3">

⚠️ 单人簇不等于发现：average 中 LC014 单独成簇，ward 中它与 LC029 合为两人簇。先核对数据，再解释生物学意义

</div>

<div class="hebmu-columns">

<div class="flex flex-col items-center">

<img src="/heatmap/tree_average.png" alt="average + euclidean 聚类热图，k=3：26 人大簇加 LC005、LC014 两个单人簇（行色条蓝/橙/绿）" class="w-full h-[22rem] object-contain rounded shadow" />

</div>

<div class="flex flex-col items-center">

<img src="/heatmap/tree_ward.png" alt="ward + euclidean 聚类热图，k=3：3 人、2 人、23 人三簇（行色条蓝/橙/绿）" class="w-full h-[22rem] object-contain rounded shadow" />

</div>

</div>

<!-- notes: LC014 值得课后看原始表达（大概率某几个基因极端高/低）。average 的"单人簇"倾向与它"全对平均"的特点一致：离群点没有盟友。ward 追求簇内方差均衡所以把大簇拆细。演示：并排两张 clustermap，同 cmap 同 center，只换 method，变化肉眼可见。-->

---
layout: default
hideFrame: true
density: compact
---

# 注释色条 row_colors：患者簇 vs 临床分期

<div class="hebmu-columns">

<div>

```python
stage = (lung.set_index('patient_id')['stage']
         .reindex(expr.index))
lut = {'I': '#55a868', 'II': '#4c72b0',
       'IIIA': '#ccb974', 'IIIB': '#e8902a',
       'IV': '#c44e52'}
sns.clustermap(z, cmap='vlag', center=0,
               method='ward',
               row_colors=stage.map(lut))
```

<v-clicks>

- `row_colors=` 接收一个**与行对齐**的颜色 Series（用 map 套用颜色映射表，见第10讲）
- 实测：色条**没有成片**，患者聚类**并不按分期分**，5 个分期的患者在树中交错分布
- 唯一可见的分期线索：LC019 与 LC021（均为 IV 期）是最先合并的一对（d=2.18，见 linkage 页）

</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

☆ 无监督原则：聚类找到的是"表达模式相似"，**不等于**临床亚型。用 row_colors 可以现场验证

</div>

</div>

<div class="flex flex-col items-center">

<img src="/heatmap/clustermap_ward_row_colors.png" alt="ward 聚类热图加 stage row_colors 注释色条（与左侧代码一致）" class="w-full h-[21rem] object-contain rounded shadow" />

</div>

</div>

<!-- notes: 本讲思政/科学态度对应目标。若色条连片=表达谱里有临床信号，才有亚型解读可做（TCGA 亚型论文的图就是这样先聚后验证）。合成数据本来就没设计分期信号，诚实告诉学生。lut 配色沿用第11讲 stage_colors，颜色跨讲一致也是可视化素养。-->

---
layout: default
---

# 参数实验：四个"标准答案"

| 组合 | 簇形态（k=3） | cophenet |
|---|---|---|
| **average + euclidean**（seaborn 默认） | 26 + 1 + 1（单人簇×2） | 0.856 |
| **complete + euclidean**（pheatmap 默认） | 2 + 3 + 23 | 0.785 |
| **ward + euclidean**（生信常用） | 3 + 2 + 23 | 0.721 |
| **average + correlation**（形状聚类） | 均衡 14 + 9 + 5 | 0.602 |

<v-clicks>

- 同一份数据，四种"标准答案"：**换参数 = 换图**
- 标准化方式也是参数：z-score 与 `standard_scale=1`（min-max 缩放）同样会改变聚类树
</v-clicks>

<div class="hebmu-callout hebmu-callout-key mt-3" v-click>

图注要用一句话写清：`method=…`、`metric=…`、标准化方式（逐基因 z-score），**三者缺一不可**

</div>

<!-- notes: 这页是课程地图文档「clustermap 参数实验（metric/method/standard_scale）」作业的课堂版。correlation 版的均衡 14+9+5：NRAS/DDR2 进了低表达组（距离页铺垫的落实）。standard_scale 一句带过，选做作业再碰。-->

---
layout: default
---

# NaN 规则：clustermap 不能以空值为输入

```python
pt = lung.pivot_table(values='survival_months',
                      index='stage', columns='smoking', aggfunc='median')
sns.clustermap(pt)   # pt 有 3 个 NaN（第12讲）
```

<div v-click>

```text
ValueError: The condensed distance matrix must contain only finite values.
```

</div>

<v-clicks>

- `heatmap` 把 NaN 显示为**空白**；`clustermap` 遇到 NaN **直接报错**，因为距离无法计算
- 处理缺失值三选一：`dropna()` 删除含缺失的行或列 / 填补（用均值时须注明填补方法）/ 改用不聚类的 `heatmap`
- 本讲 expr 矩阵**无缺失值**，这是它能直接聚类的**前提**。拿到新数据，先用 `isna().sum()` 检查

</v-clicks>

<div class="hebmu-callout hebmu-callout-warning mt-3" v-click>

⚠️ 第12讲说"空白也能说明问题"，但在聚类中**行不通**：计算树状图需要每个格子都有数值

</div>

<!-- notes: 报错信息是 'distance matrix contains Inf/NaN' 一类，现场跑一次让学生看到报错长相。填充=imputation，生信里有 KNN/迭代插补等专门方法，本课只要求"注明填充方法"。pivot 例子的 3 个 NaN：I/yes、IIIB/no、IV/no（第12讲实测）。-->

---
layout: section
sectionNumber: 6
sectionTitle: 'R 对照与总结'
sectionTitleEn: 'R Crosswalk & Summary'
---

---
layout: default
---

# pheatmap ↔ clustermap 逐项对照

> pheatmap 是生信论文最常用的 R 热图包，**前8讲未讲**，本页作衔接拓展。右列每个参数今天都动手用过，左列先对照认读即可。入门读物里的 ggplot2 默认热图 `geom_tile()` 同理。

| 需求 | pheatmap (R) | clustermap (seaborn) |
|---|---|---|
| 标准化 | `scale="row"`（基因在行） | 手动 z 或 `z_score=1`（基因在列） |
| 聚类方法 | `clustering_method="complete"` | `method=`（默认 average） |
| 距离 | `clustering_distance_rows/cols=` | `metric=` |
| 样本注释 | `annotation_col=`（文字+图例） | `row_colors=`（纯色条） |
| 切树取簇 | `cutree(k=3)` | `fcluster(linkage, 3)` 手动 |
| 关闭聚类 | `cluster_rows=FALSE` | `row_cluster=False` |
| 色板 | `colorRampPalette(c(...))` | `cmap="vlag"` |
| 保存 | `filename="fig.pdf"` | `g.savefig("fig.pdf")` |

<v-clicks>

- 最大差异：**方向**：pheatmap 惯例**基因在行**（scale="row"），seaborn 惯例**样本在行**（z_score=1）。翻译时先转置想清楚

</v-clicks>

<!-- notes: 这张表是作业3翻译题的评分参照，课后发 PDF。annotation 差异要讲透：pheatmap 的 annotation_col 能显示文字标签和图例，clustermap 的 row_colors 只上色，要文字得手动 g.ax_heatmap.text 补。方向差异是真实易错点：R 用户把 expr 直接丢给 clustermap 会发现"行错了"。-->

---
layout: default
---

# 翻译示范：一段 pheatmap → clustermap

```r
# R 原版
library(pheatmap)
pheatmap(expr, scale = "row", clustering_method = "ward.D2",
         annotation_col = clin,
         color = colorRampPalette(c("blue","white","red"))(100),
         filename = "fig.pdf")
```

```python
# Python 译文（基因在列 → 按列 z-score）
z = (expr - expr.mean()) / expr.std()
g = sns.clustermap(z, method='ward', metric='euclidean',
                   row_colors=stage.map(lut), cmap='RdBu_r', center=0)
g.savefig('fig.pdf', dpi=300, bbox_inches='tight')
```

<v-clicks>

- `ward.D2` ↔ `method='ward'`（scipy 的 ward 即 ward.D2，知道即可，不展开）
- `annotation_col`（data.frame）↔ `row_colors`（颜色 Series）：信息变少，补救 = 图注写全

</v-clicks>

<div class="hebmu-callout hebmu-callout-procedure mt-3" v-click>

翻译三步：①认参数（对照表）②转置想方向 ③跑通并比对树形

</div>

<!-- notes: 作业3就是这套动作。ward.D2 vs ward.D 一句话带过：D2 用距离的平方，scipy 的 'ward' 与 D2 等价，好奇者查 scipy 文档。colorRampPalette(c("blue","white","red"))(100) 对应 matplotlib 的 cmap='RdBu_r'（内置 256 档发散红蓝）。-->

---
layout: default
---

# 课堂小测（快问快答）

<v-clicks>

1. 热身题（书ch12）：`t` 是字符串列表，`sorted(t, key=len)` 做什么？

2. 热身题（书ch10）：`d1 = {'a': 1}`，执行 `{d1: 3}` 会怎样？

3. z-score 矩阵的热图该配哪类色板？为什么必须 `center=0`？

4. 同一数据，默认 average 与 ward 的行顺序不同，这说明什么？

</v-clicks>

<div class="hebmu-callout hebmu-callout-check mt-4" v-click>

答案：① **生成新列表，按长度从短到长**（`sorted` 不改原表，`key=len` 按长度）　② **TypeError：字典不可哈希，不能作键**（可变对象不可哈希）　③ **发散色**（vlag/RdBu_r）：z 有正负、0 = 基因自身平均水平，色带必须对称落在 0 上　④ **聚类结果依赖参数**（method×metric×标准化）：图注必须写全三者

</div>

<!-- notes: ①②为 ThinkPythonSolutions 题库热身题（assessments/quiz_bank/warmups_ch09-ch16.md 第13讲，MIT），检验第10-12讲文本排序/字典哈希留存；①的key函数思想正接"按聚类顺序重排行列"；②正接"为什么索引用字符串不用列表"。③④为本讲概念自检，各请1名学生。-->

---
layout: default
---

# 本讲总结

<div class="hebmu-callout hebmu-callout-key">

**表达矩阵 → 标准化 → 层次聚类 → 带注释的热图；参数不是细节，是结论的一部分**

</div>

<v-clicks>

1. **Z-score 落实**：基因各自归一（第10讲的公式使热图可读；TPM 量级差约 41 倍、0.18~456，标准化后才看得出模式）
2. **聚类三要素**：距离 × 连接法 × 标准化，每个都要写进图注（cophenet 是参考，不是裁判）
3. **clustermap 四块**：行树 / 列树 / 热图 / 色条；`row_colors` 当场检验临床信号
4. **无监督原则**：聚类不承诺分期/亚型，实测色条颜色交错就是证据

</v-clicks>

<div class="mt-4" v-click>

下一讲：**Plotly 交互可视化**。静态热图 560 格只能"看"，交互图让读者**查**

</div>

<!-- notes: 四点对应学习目标的 Knowledge×2 + Ability×1 + Thinking×1。"参数不是细节，是结论的一部分"是本讲带走的一句话。-->

---
layout: default
---

# 课后作业（12-10 交）

<div class="text-sm">

1. **参数实验报告**：z 矩阵 + `row_colors=stage`，跑三组：`complete+euclidean`（pheatmap 默认）/ `average+euclidean`（seaborn 默认）/ `ward+euclidean`（生信常用），各 `savefig` dpi=300。回答：① 三棵树的簇构成有何不同？② LC019 与 LC021 在哪组参数下最先合并？③ 用 cophenet（0.785 / 0.856 / 0.721）一句话解释差异

2. **基因侧（二选一）**：
   - A：`linkage(z.T)` 对 20 个基因聚类，`fcluster` 切 k=3，列出各组基因（核对：ALK/BRAF/KEAP1 应同组）
   - B：`z.corr()` 20×20 基因相关矩阵 → `clustermap`（行=基因）；找出与 EGFR 最共表达的基因（核对：MET，r ≈ 0.37）

3. **翻译题**：把下面 pheatmap 代码翻译成 clustermap（对照表可直接引用）：
   `pheatmap(expr, scale="row", clustering_method="complete", annotation_col=clin)`
   并用一句话回答：哪个参数**最容易被译错**？

</div>

选做（不计分）：用 `standard_scale=1` 重做作业 1，对比 z-score 版，树变了吗？

<!-- notes: 作业1落实课程地图文档「clustermap参数实验」；核对数字全部2026-11-03实测。作业2-A核对：{EGFR,TP53,MET,PIK3CA,STK11,MAP2K1,RIT1}/{ALK,BRAF,KEAP1}/其余10个。翻译题答案口径：最易译错的是方向（scale="row"基因在行 → 按列z）或 annotation_col→row_colors 的信息降级，两个都算对。-->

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

**第14讲 高级可视化与交互：Plotly** · 2026-12-10（周四 6–7节）

- `plotly.express`：散点/火山图的 hover 模板（**f-string 实战**）
- 3D 散点（PCA）与导出 HTML 交互件，作业可提交"会转的图"

<div class="hebmu-callout hebmu-callout-procedure mt-3">

预习：[plotly.express 入门](https://plotly.com/python/plotly-express/)（跑通第一张散点即可）；Think Python 3e [ch13 f-string](https://allendowney.github.io/ThinkPython/)（hover 模板的预习材料）。思考：静态热图 560 个格子，交互图怎么让读者"查"到每个格子的数值？

</div>

<!-- notes: 思考题答案：hover 悬停显示 基因×患者×z值 三元组；colorbar 变 scalebar，交互图把"精确读数"还给读者，正好补第5页说的"热图不追求精确读数"的短板。第14讲热身题：ch8 字符串比较（'Orange'<'apple'）+ ch13 f-string。-->

---
layout: end
endMessage: '谢谢聆听'
endMessageEn: 'Thank You'
---
