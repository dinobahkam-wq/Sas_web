export type EditorialProductKey =
  | 'study-report'
  | 'political-analysis'
  | 'economic-reading'
  | 'opinion'
  | 'international-press'
  | 'news'
  | 'daily-briefing'
  | 'visual-knowledge'
  | 'expert-commentary'
  | 'policy-dossier';

export type EditorialProductSpec = {
  key: EditorialProductKey;
  title: string;
  description: string;
  categoryIds: readonly number[];
  href?: string;
  active: boolean;
  preserveCoverAspect: boolean;
};

/**
 * Editorial product registry for SAS.
 * Maps active WordPress categories accurately and reserves future-ready product slots
 * (daily briefing, visual knowledge, expert commentary, policy dossiers) without
 * rendering empty sections until editorial categories/content are approved.
 */
export const editorialProducts: Record<EditorialProductKey, EditorialProductSpec> = {
  'study-report': {
    key: 'study-report',
    title: 'الدراسات والتقارير',
    description: 'أوراق تقدير الموقف والتقارير البحثية الموثقة',
    categoryIds: [10, 15],
    href: '/reports',
    active: true,
    preserveCoverAspect: true,
  },
  'political-analysis': {
    key: 'political-analysis',
    title: 'التحليلات السياسية',
    description: 'قراءات تحليلية في التحولات السياسية والإقليمية',
    categoryIds: [14],
    href: '/political-analysis',
    active: true,
    preserveCoverAspect: true,
  },
  'economic-reading': {
    key: 'economic-reading',
    title: 'قراءات اقتصادية',
    description: 'متابعات ومؤشرات اقتصادية منشورة',
    categoryIds: [16],
    href: '/economical-readings',
    active: true,
    preserveCoverAspect: true,
  },
  opinion: {
    key: 'opinion',
    title: 'المقالات والرأي',
    description: 'مساهمات فكرية وقراءات في الشأن العام',
    categoryIds: [11],
    href: '/articles-opinions',
    active: true,
    preserveCoverAspect: false,
  },
  'international-press': {
    key: 'international-press',
    title: 'الصحافة الدولية',
    description: 'متابعات وترجمات من الصحافة العالمية',
    categoryIds: [9],
    href: '/international-press',
    active: true,
    preserveCoverAspect: false,
  },
  news: {
    key: 'news',
    title: 'الأخبار والمستجدات',
    description: 'تغطية ساس للأحداث المحلية والإقليمية',
    categoryIds: [4, 5, 6, 8],
    href: '/news',
    active: true,
    preserveCoverAspect: false,
  },
  'daily-briefing': {
    key: 'daily-briefing',
    title: 'الإحاطة اليومية',
    description: 'ملخصات يومية مركزة',
    categoryIds: [],
    active: false,
    preserveCoverAspect: true,
  },
  'visual-knowledge': {
    key: 'visual-knowledge',
    title: 'المعرفة البصرية',
    description: 'إنفوجرافيك وخرائط معرفية',
    categoryIds: [25, 23],
    href: '/infographic',
    active: false,
    preserveCoverAspect: true,
  },
  'expert-commentary': {
    key: 'expert-commentary',
    title: 'تعليق خبير',
    description: 'تعليقات مركزة من باحثين ومختصين',
    categoryIds: [],
    active: false,
    preserveCoverAspect: false,
  },
  'policy-dossier': {
    key: 'policy-dossier',
    title: 'الملفات السياسية',
    description: 'ملفات بحثية جامعة حول قضايا محددة',
    categoryIds: [],
    active: false,
    preserveCoverAspect: true,
  },
};
