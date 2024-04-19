import React from 'react';
import ExchangeItem, { ExchangeItemType } from './exchange-item';


const DATA: ExchangeItemType[] = [
  {
    id: '0',
    source: require('../../../../../../assets/images/bitcoin.png'),
    name: 'Bitcoin',
    shortName: 'BTC',
    price: '$64,717.77',
    priceChange: '4.99%',
  },
  {
    id: '1',
    source: require('../../../../../../assets/images/ethereum.png'),
    name: 'Ethereum',
    shortName: 'BTC',
    price: '$3,249.72',
    priceChange: '5.4%',
  },
];

function ExchangeWidget() {
  return (
    <>
      {DATA.map((item, index) => (
        <ExchangeItem
          key={item.id}
          item={item}
          index={index}
        />
      ))}
    </>
  );
}

export default ExchangeWidget;
