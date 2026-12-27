/**
 * 会思考的数学 · 章节核心知识点概念卡片库 (Concept Cards Library)
 * ====================================================================
 * 后续添加新章节知识点极简指南：
 * 只要在下方对象中增加一行键值对即可！
 * 键名可以对应：知识点关键词、小节名称或导航条标题。
 * 
 * 字段说明：
 * - title: 概念完整标题（支持中英文）
 * - badge: 知识点类别标签（如：核心性质、几何判别、常考避坑）
 * - formula: 核心定理公式（LaTeX 格式，自动 KaTeX 渲染）
 * - intuition: 傻子都能懂的本质人话白话解释
 * - geometry: 几何图像特征 / 对称规律
 * - pitfall: 易错避坑警示
 * - image: 配图相对路径（可选，支持 SVG / PNG）
 */

window.MATH_CONCEPT_CARDS = {
  // ==========================================
  // 高中数学 · 第3章 函数概念与性质
  // ==========================================
  "定义域": {
    chapter: 3,
    title: "函数的定义域 (Domain)",
    badge: "三要素核心·原材料准入",
    formula: "D = \\{x \\in \\mathbb{R} \\mid f(x) \\text{ 有意义}\\}",
    intuition: "加工机器唯一被允许投喂的原材料集合！任何让机器“短路/报错（无意义）”的原料绝对禁止入内。四大军规：分母不为零、偶次根非负、零次底不为零、对数真数严格为正。",
    geometry: "函数图像在 x 轴上的水平跨度投影。",
    pitfall: "高考生死铁律：“定义域优先原则”！做化简、讨论单调奇偶性或复合函数前，第一动作必须先写出定义域！",
    image: "图片/高中/概念/高中-第03章-概念图-垂直线检验.svg"
  },

  "值域": {
    chapter: 3,
    title: "函数的值域 (Range)",
    badge: "三要素核心·最终成品输出",
    formula: "C = \\{f(x) \\mid x \\in D\\}",
    intuition: "把定义域里所有的合法原料全部喂进机器，产出的所有成品装进一个大袋子里！高中六大求值域武器：二次配方法、分式分离常数法、区间单调性法、根式换元法、基本不等式法与图像法。",
    geometry: "函数图像在 y 轴上的垂直高度覆盖投影（从全局最高点到最低点）。",
    pitfall: "“换元必换限”！令 t = g(x) 换元后，第一步必须立即标明新变量 t 的取值范围，否则会非法扩大定义域导致全错。",
    image: "图片/高中/概念/高中-第03章-概念图-二次函数闭区间值域.svg"
  },

  "单调性": {
    chapter: 3,
    title: "函数的单调性 (Monotonicity)",
    badge: "单向变动趋势",
    formula: "x_1 < x_2 \\implies f(x_1) < f(x_2) \\; (\\uparrow)",
    intuition: "自变量 x 沿着数轴往右跑时，函数值 y 的爬升或滑落趋势。增函数同向跑，减函数反向跑。",
    geometry: "图像自左向右看，呈单一爬升或下降形态。",
    pitfall: "书写单调区间时，绝对不能用并集符号 ∪ 联结！只能用“和”或逗号隔开。",
    image: ""
  },

  "偶函数": {
    chapter: 3,
    title: "偶函数 (Even Function)",
    badge: "轴对称性",
    formula: "f(-x) = f(x)",
    intuition: "塞进相反数，产出完全一样！加工机器把负号直接“吃掉消化了”。",
    geometry: "图像关于 y 轴成轴对称，左右对折完全重合。",
    pitfall: "生死前提：定义域必须严格关于原点对称！不对称直接判定非奇非偶。",
    image: "图片/高中/概念/高中-第03章-概念图-奇偶性与对称性.svg"
  },

  "奇函数": {
    chapter: 3,
    title: "奇函数 (Odd Function)",
    badge: "中心对称性",
    formula: "f(-x) = -f(x)",
    intuition: "塞进相反数，产出正好相反！加工机器把负号“原封不动吐到外面”。",
    geometry: "图像关于坐标原点 O 成中心对称，绕原点旋转 180° 完全重合。",
    pitfall: "若奇函数在 x = 0 处有定义，则必有 f(0) = 0！",
    image: "图片/高中/概念/高中-第03章-概念图-奇偶性与对称性.svg"
  },

  "垂直线检验": {
    chapter: 3,
    title: "垂直线检验 (Vertical Line Test)",
    badge: "几何判别神器",
    formula: "x = a \\text{ 与图像交点} \\le 1",
    intuition: "直尺平行于 y 轴左右扫描：任何一处竖直线与曲线交点至多 1 个才叫函数！",
    geometry: "单向单值确定性：一个输入 x 只能唯一对应一个输出 y。",
    pitfall: "圆切出上下 2 个交点，属于一对多违规，故整圆不是函数！",
    image: "图片/高中/概念/高中-第03章-概念图-垂直线检验.svg"
  },

  "二次函数区间值域": {
    chapter: 3,
    title: "二次函数闭区间值域 (Quadratic Range)",
    badge: "极值投影法",
    formula: "y = a(x-h)^2 + k",
    intuition: "闭区间求值域切忌只代两端点！必须看顶点对称轴是否落在区间内。",
    geometry: "值域对应函数图像在 y 轴上的垂直高度覆盖投影。",
    pitfall: "对称轴在区间内时，顶点必定是全局极值点！",
    image: "图片/高中/概念/高中-第03章-概念图-二次函数闭区间值域.svg"
  },

  "复合函数": {
    chapter: 3,
    title: "复合函数 (Composite Function)",
    badge: "串联加工流水线",
    formula: "y = f(g(x))",
    intuition: "俄罗斯套娃流水线：原料 x 先喂给 g 产出半成品 u，再喂给 f 产出最终成品 y。",
    geometry: "单调性法则：“同增异减”（增增得增，减减得增，增减得减）。",
    pitfall: "外层机器的肚子只能吃它定义域内的东西，内层值域必须落在外层定义域中！",
    image: ""
  },

  "周期性": {
    chapter: 3,
    title: "函数的周期性 (Periodicity)",
    badge: "跑圈循环规律",
    formula: "f(x+T) = f(x) \\quad (T \\neq 0)",
    intuition: "像操场跑圈一样，自变量每跨过一个周期 T，函数值就原样重演一次！",
    geometry: "图像在整个实数轴上无限循环复制相同的几何波形。",
    pitfall: "高频伪装：“两对称必有周期”！双轴得周期 T=2|a-b|，一轴一心得周期 T=4|a-b|。",
    image: ""
  },

  "分段函数": {
    chapter: 3,
    title: "分段函数 (Piecewise Function)",
    badge: "分段分类加工",
    formula: "f(x) = \\begin{cases} g(x), & x \\in D_1 \\\\ h(x), & x \\in D_2 \\end{cases}",
    intuition: "自变量跑到不同的地盘区间，就要遵循该地盘专属的流水线加工法则！",
    geometry: "由几段不同形态的曲线拼接而成，但依然是一个单一的完整函数。",
    pitfall: "分段解方程或求最值时，解出的根必须代回对应分段区间检验是否合法！",
    image: ""
  },

  // ==========================================
  // 高中数学 · 第1章 集合与逻辑
  // ==========================================
  "交集": {
    chapter: 1,
    title: "交集 (Intersection)",
    badge: "公共重叠运算",
    formula: "A \\cap B = \\{x \\mid x \\in A \\text{ 且 } x \\in B\\}",
    intuition: "符号 ∩ 开口朝下像拱门！两人必须共同拥有才算数，必须两边都在（并且 / and）。",
    geometry: "Venn 韦恩图中两个圆圈相交重叠的橄榄核区域。",
    pitfall: "若两集合没有任何公共元素，交集是空集 ∅，绝不能写成无解！",
    image: ""
  },

  "并集": {
    chapter: 1,
    title: "并集 (Union)",
    badge: "合二为一运算",
    formula: "A \\cup B = \\{x \\mid x \\in A \\text{ 或 } x \\in B\\}",
    intuition: "符号 ∪ 开口朝天像个大收纳盆（取自 Union 首字母 U）！通通倒在一起，重样的只留一份。",
    geometry: "Venn 韦恩图中两个圆圈所覆盖的所有合并区域。",
    pitfall: "合并时必须牢记元素的“互异性”，重复出现的元素绝对不能写两遍！",
    image: ""
  },

  "补集": {
    chapter: 1,
    title: "全集与补集 (Complement)",
    badge: "对立抠除运算",
    formula: "\\complement_U A = \\{x \\mid x \\in U \\text{ 且 } x \\notin A\\}",
    intuition: "除了你之外的全宇宙！全集大披萨被你咬掉一块 A，剩下的那一整圈边边就是补集。",
    geometry: "矩形全集大画卷中，抠除掉集合 A 圆圈之后的所有背景区域。",
    pitfall: "连续实数求补集口诀：“原包则补空，原空则补包”，端点开闭一定要调转！",
    image: ""
  },

  "空集": {
    chapter: 1,
    title: "空集 ∅ (Empty Set)",
    badge: "零元素特殊集",
    formula: "\\emptyset \\subseteq A \\quad (\\forall A)",
    intuition: "一个空空如也、什么都没装的空气袋子！空集是一切集合的子集，是一切非空集合的真子集。",
    geometry: "没有任何点的虚无区域，元素个数 card(∅) = 0。",
    pitfall: "“见包含，必分类”：题目给 A ⊆ B 时，第一反应必须先考虑 A = ∅！",
    image: ""
  },

  "子集": {
    chapter: 1,
    title: "子集 (Subset)",
    badge: "包含关系",
    formula: "A \\subseteq B \\iff (\\forall x \\in A \\implies x \\in B)",
    intuition: "小盒子 A 里的每一件物品，都在大盒子 B 里面。",
    geometry: "Venn 图中，区域 A 完全被区域 B 包裹在内。",
    pitfall: "空集 ∅ 是一切集合的子集！讨论子集时永远别忘了考虑 A = ∅ 的情况。",
    image: ""
  },

  "充要条件": {
    chapter: 1,
    title: "充要条件 (Equivalence)",
    badge: "逻辑等价",
    formula: "p \\iff q \\quad (p \\Rightarrow q \\text{ 且 } q \\Rightarrow p)",
    intuition: "有你就必有我，有我你也跑不掉！两者在逻辑上完全等价、可以相互取代。",
    geometry: "在集合语言中，充要条件意味着集合 P 与集合 Q 完全相等 (P = Q)。",
    pitfall: "小范围可以推出大范围，大范围推不出小范围（小是大的充分条件）。",
    image: ""
  },

  // ==========================================
  // 高中/初中数学 · 基本不等式与二次体系
  // ==========================================
  "基本不等式": {
    chapter: 2,
    title: "基本不等式 (AM-GM Inequality)",
    badge: "均值神级定理",
    formula: "\\frac{a+b}{2} \\ge \\sqrt{ab} \\quad (a>0, b>0)",
    intuition: "算术平均数永远大于等于几何平均数！和定积最大，积定和最小。",
    geometry: "半圆中直径斜边（算术平均）永远大于等于半弦长（几何平均）。",
    pitfall: "求最值核心三戒律：“一正、二定、三相等”，缺一不可！",
    image: ""
  },

  "一元二次不等式": {
    chapter: 2,
    title: "一元二次不等式解法",
    badge: "口诀秒杀",
    formula: "ax^2+bx+c > 0 \\; (a>0)",
    intuition: "化开口向上为正，求出两根后：“大于零取两边，小于零取中间”！",
    geometry: "二次函数抛物线投影到 x 轴上的区间：大于 0 看上方两翼，小于 0 看下方盆地。",
    pitfall: "二次项系数如果带负号，先两边乘 -1 调转不等号方向！",
    image: ""
  },

  "三个二次": {
    chapter: 2,
    title: "“三个二次”内在联系",
    badge: "三位一体",
    formula: "y=ax^2+bx+c \\; \\leftrightarrow \\; ax^2+bx+c=0 \\; \\leftrightarrow \\; >0",
    intuition: "二次函数是动态全景，二次方程是切片截距，二次不等式是投影区间。",
    geometry: "抛物线穿透 x 轴交点即方程的实根，判别式 Δ<0 说明悬空无交点。",
    pitfall: "遇到恒成立问题时，若首项系数带参数，第一步务必先讨论二次项系数为 0 的情况！",
    image: ""
  }
};
