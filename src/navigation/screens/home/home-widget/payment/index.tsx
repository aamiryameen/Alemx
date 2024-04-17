import React from 'react';
import PaymentWidgetItem from './widget-item';


const WIDGET_DATA = [
  {
    id: '0',
    title: 'Starbucks',
    amount: '-$17.00',
    source: require('../../../../../../assets/images/starbucks.png'),
  },
  {
    id: '1',
    title: 'Nike',
    amount: '-$17.00',
    source: require('../../../../../../assets/images/nike.png'),
  },
  {
    id: '2',
    title: 'Starbucks',
    amount: '-$17.00',
    source: require('../../../../../../assets/images/starbucks.png'),
  },
];

function PaymentWidgetItems() {
  return (
    <>
      {WIDGET_DATA.map(item => (
        <PaymentWidgetItem
          key={item.id}
          amount={item.amount}
          source={item.source}
          title={item.title}
        />
      ))}
    </>
  );
}

export default PaymentWidgetItems;
