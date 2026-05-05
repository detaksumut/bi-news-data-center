export enum ArticleType {
  POLICY = 'policy',
  FACT_CHECK = 'fact_check',
  VISUAL_DATA = 'visual_data',
}

export enum FactCheckStatus {
  TRUE = 'BENAR',
  FALSE = 'SALAH',
  MISLEADING = 'MENYESATKAN',
}

export interface ConstitutionalTest {
  article: string;
  pilar: string; // e.g. "Kesejahteraan Umum"
  analysis: string;
  compliance: boolean;
}

export interface Article {
  id: string;
  type: ArticleType;
  title: string;
  slug: string;
  summary: string;
  content: string;
  author: string;
  date: string;
  imageUrl?: string;
  videoUrl?: string;
  status?: FactCheckStatus;
  constitutionalTests?: ConstitutionalTest[];
  impact?: {
    positive: string[];
    negative: string[];
    affectedGroups: string[];
  };
  implementationAnalysis?: string;
  publicResponse?: string;
  conclusion: string;
}

export interface FactOfDay {
  data: string;
  insight: string;
}
