export const REPORT_CATEGORIES = [
  {
    id: 'SPAM',
    title: 'Spam behavior',
    description: ''
  },
  {
    id: 'ILLEGAL_PRODUCTS',
    title: 'Selling illegal products',
    description: ''
  },
  {
    id: 'SCAMMING',
    title: 'Scamming',
    description: ''
  },
  {
    id: 'HATE_VIOLENCE',
    title: 'Spreading hate or promoting violence',
    description: ''
  },
  {
    id: 'EXPLICIT_CONTENT',
    title: 'Sharing explicit or adult content',
    description: ''
  },
  {
    id: 'COPYRIGHT',
    title: 'Copyright infringement',
    description: ''
  },
  {
    id: 'FAKE_IDENTITY',
    title: 'Fake identity',
    description: ''
  },
  {
    id: 'HARASSMENT',
    title: 'Harassment',
    description: ''
  }
] as const;

export type ReportCategory = typeof REPORT_CATEGORIES[number];

export const getReportCategory = (id: string): ReportCategory | undefined => {
  return REPORT_CATEGORIES.find(category => category.id === id);
};
