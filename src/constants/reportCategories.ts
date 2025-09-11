export const REPORT_CATEGORIES = [
  {
    id: 'spam',
    title: 'Spam behavior',
    description: ''
  },
  {
    id: 'illegal_products',
    title: 'Selling illegal products',
    description: ''
  },
  {
    id: 'scamming',
    title: 'Scamming',
    description: ''
  },
  {
    id: 'hate_violence',
    title: 'Spreading hate or promoting violence',
    description: ''
  },
  {
    id: 'explicit_content',
    title: 'Sharing explicit or adult content',
    description: ''
  },
  {
    id: 'copyright',
    title: 'Copyright infringement',
    description: ''
  },
  {
    id: 'fake_identity',
    title: 'Fake identity',
    description: ''
  },
  {
    id: 'harassment',
    title: 'Harassment',
    description: ''
  }
] as const;

export type ReportCategory = typeof REPORT_CATEGORIES[number];

export const getReportCategory = (id: string): ReportCategory | undefined => {
  return REPORT_CATEGORIES.find(category => category.id === id);
};
