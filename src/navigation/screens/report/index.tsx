import React from 'react';
import CategoryListScreen from '../report-categories';
import { reportCategories } from 'constants/categories';

const ReportScreen = () => {
  return (
    <CategoryListScreen
      categories={reportCategories}
      screenTitle="Report"
      navigationRoute="ReportDetail"
    />
  );
};

export default ReportScreen;
