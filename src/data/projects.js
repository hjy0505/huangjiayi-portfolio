export const categories = [
  { id: 'all', label: '全部作品' },
  { id: 'brand', label: '品牌视觉与包装' },
  { id: 'poster', label: '海报视觉' },
  { id: 'ai', label: 'AI 辅助视觉' },
  { id: 'h5', label: 'H5 / 活动视觉' },
  { id: 'drawing', label: '手绘与课程作业' },
];

export const documents = {
  portfolio: {
    label: '在线查看作品集',
    href: 'public/assets/documents/portfolio.pdf',
    description: '在线查看完整作品集 PDF',
  },
  resume: {
    label: '在线查看简历',
    href: 'public/assets/documents/resume.pdf',
    description: '在线查看品牌视觉设计实习简历 PDF',
  },
};

export const skills = [
  { label: '品牌视觉', category: 'brand' },
  { label: '包装设计', category: 'brand' },
  { label: '海报版式', category: 'poster' },
  { label: 'AI 辅助视觉', category: 'ai' },
  { label: '活动视觉', category: 'h5' },
  { label: '手绘基础', category: 'drawing' },
];

export const projects = [
  {
    id: 'fanzai-coffee',
    title: '饭仔咖啡品牌视觉',
    category: 'brand',
    tags: ['品牌视觉', '包装延展', '商业视觉'],
    summary: '围绕咖啡品牌的识别、包装和传播触点建立温暖且有记忆点的视觉系统。',
    role: '品牌视觉设计',
    year: '2026',
    cover: 'public/assets/projects/fanzai-coffee/cover.jpg',
    gallery: [
      'public/assets/projects/fanzai-coffee/01.jpg',
      'public/assets/projects/fanzai-coffee/02.jpg',
      'public/assets/projects/fanzai-coffee/03.jpg',
    ],
    tabs: {
      overview: ['定义品牌调性，建立能用于包装、海报和社媒传播的视觉语言。'],
      process: ['从品牌关键词、色彩关系、字体层级和包装场景推导视觉系统。'],
      outcome: ['形成品牌主视觉、包装画面和系列传播图，适合作为首页重点项目。'],
    },
    highlights: [
      { label: '配色', body: '使用温暖色调增强咖啡品牌的亲和力。' },
      { label: '延展', body: '视觉元素可延展到包装、贴纸和海报。' },
    ],
  },
  {
    id: 'qingyun',
    title: '轻云品牌包装视觉',
    category: 'brand',
    tags: ['包装', '视觉系统', '清爽调性'],
    summary: '以轻盈、清爽的品牌气质组织包装视觉和系列画面。',
    role: '视觉设计',
    year: '2026',
    cover: 'public/assets/projects/qingyun/cover.jpg',
    gallery: [
      'public/assets/projects/qingyun/01.jpg',
      'public/assets/projects/qingyun/02.jpg',
      'public/assets/projects/qingyun/03.jpg',
    ],
    tabs: {
      overview: ['项目强调轻盈、自然和干净的视觉印象。'],
      process: ['通过色块、留白和产品画面建立统一包装识别。'],
      outcome: ['输出系列包装视觉和可用于网页展示的关键图。'],
    },
    highlights: [
      { label: '留白', body: '通过留白提升包装呼吸感。' },
      { label: '统一性', body: '让不同画面在色彩和构图上保持同一品牌气质。' },
    ],
  },
  {
    id: 'three-squirrels',
    title: '三只松鼠商业视觉练习',
    category: 'brand',
    tags: ['商业品牌', '包装', '促销视觉'],
    summary: '基于成熟品牌语境进行商业化视觉练习，强化版式和传播效率。',
    role: '视觉设计练习',
    year: '2026',
    cover: 'public/assets/projects/three-squirrels/cover.jpg',
    gallery: [
      'public/assets/projects/three-squirrels/01.jpg',
      'public/assets/projects/three-squirrels/02.jpg',
    ],
    tabs: {
      overview: ['围绕商业品牌的识别资产进行促销和包装视觉表达。'],
      process: ['分析品牌既有调性，重组图文层级和画面节奏。'],
      outcome: ['形成多张商业视觉页面，展示对成熟品牌的适配能力。'],
    },
    highlights: [
      { label: '商业性', body: '强调信息层级和购买场景中的识别效率。' },
      { label: '适配', body: '在既有品牌资产下保持清晰、活跃的促销表达。' },
    ],
  },
  {
    id: 'poster-series',
    title: '海报视觉设计系列',
    category: 'poster',
    tags: ['海报', '版式', '视觉表现'],
    summary: '展示商业海报、护肤品海报、美妆海报等版式与视觉表现能力。',
    role: '海报视觉设计',
    year: '2026',
    cover: 'public/assets/projects/poster-series/cover.jpg',
    gallery: [
      'public/assets/projects/poster-series/01.jpg',
      'public/assets/projects/poster-series/02.jpg',
      'public/assets/projects/poster-series/03.jpg',
    ],
    tabs: {
      overview: ['通过不同主题海报展示画面组织、色彩和视觉冲击力。'],
      process: ['根据产品属性和传播目标调整构图、字体层级与主视觉比例。'],
      outcome: ['形成适合线上展示和活动传播的系列海报画面。'],
    },
    highlights: [
      { label: '版式', body: '控制标题、产品和辅助信息的阅读顺序。' },
      { label: '冲击力', body: '用色彩和主体比例强化第一眼吸引力。' },
    ],
  },
  {
    id: 'ai-visual-practice',
    title: 'AI 辅助视觉设计实践',
    category: 'ai',
    tags: ['AI 视觉', '概念生成', '设计实践'],
    summary: '将 AI 辅助生成用于视觉探索、氛围推演和商业画面方向验证。',
    role: 'AI 辅助视觉实践',
    year: '2026',
    cover: 'public/assets/projects/ai-visual-practice/cover.jpg',
    gallery: [
      'public/assets/projects/ai-visual-practice/01.jpg',
      'public/assets/projects/ai-visual-practice/02.jpg',
    ],
    tabs: {
      overview: ['展示 AI 在视觉方向探索和画面气质验证中的辅助价值。'],
      process: ['通过关键词、参考风格和迭代筛选控制生成结果，再进行设计判断。'],
      outcome: ['沉淀可用于提案和视觉实验的 AI 辅助画面。'],
    },
    highlights: [
      { label: '效率', body: '用 AI 快速扩展视觉方向，再筛选可落地方案。' },
      { label: '判断', body: '保持设计师对构图、品牌适配和传播目标的主导。' },
    ],
  },
  {
    id: 'wahaha-h5',
    title: '娃哈哈 H5 活动视觉',
    category: 'h5',
    tags: ['H5', '活动视觉', '互动页面'],
    summary: '围绕品牌活动场景设计移动端 H5 视觉，兼顾识别度和页面节奏。',
    role: '活动视觉设计',
    year: '2026',
    cover: 'public/assets/projects/wahaha-h5/cover.jpg',
    gallery: [
      'public/assets/projects/wahaha-h5/01.jpg',
      'public/assets/projects/wahaha-h5/02.jpg',
    ],
    tabs: {
      overview: ['以移动端活动传播为目标，建立轻快、直接的品牌视觉页面。'],
      process: ['拆分活动信息层级，规划首屏、互动节点和结果页的视觉重点。'],
      outcome: ['输出 H5 页面关键视觉，适合展示活动设计和移动端表达能力。'],
    },
    highlights: [
      { label: '移动端', body: '按手机浏览节奏安排画面层级和按钮位置。' },
      { label: '活动感', body: '通过明快配色和节奏化版式提升参与感。' },
    ],
  },
  {
    id: 'drawing-coursework',
    title: '手绘课程作业',
    category: 'drawing',
    tags: ['手绘', '插画', '课程作业'],
    summary: '补充展示造型、线条、构图和基础绘画能力，作为视觉设计能力的支撑。',
    role: '课程作业',
    year: '2026',
    cover: 'public/assets/projects/drawing-coursework/cover.jpg',
    gallery: [
      'public/assets/projects/drawing-coursework/01.jpg',
      'public/assets/projects/drawing-coursework/02.jpg',
    ],
    tabs: {
      overview: ['展示头像、纹样、树形和版面等基础手绘练习。'],
      process: ['从造型观察、线条控制和画面排布出发完成课程作业。'],
      outcome: ['作为作品集补充分类，体现基础造型和视觉组织能力。'],
    },
    highlights: [
      { label: '基础', body: '体现线条、比例和画面组织的基本功。' },
      { label: '补充', body: '与商业项目形成能力互补，不抢占品牌视觉主线。' },
    ],
  },
];
