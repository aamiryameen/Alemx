import React from 'react';
import ExchangeItem, { ExchangeItemType } from './exchange-item';


const DATA: ExchangeItemType[] = [
  {
    id: '0',
    source: require('../../../../../../assets/images/bitcoin.png'),
    name: 'Bitcoin',
    shortName: 'BTC',
    price: '$42,302',
    priceChange: '1.2%',
  },
  {
    id: '1',
    source: require('../../../../../../assets/images/ethereum.png'),
    name: 'Ethereum',
    shortName: 'BTC',
    price: '$42,302',
    priceChange: '1.2%',
  },
  {
    id: '2',
    source: require('../../../../../../assets/images/bitcoin.png'),
    name: 'Bitcoin',
    shortName: 'BTC',
    price: '$42,302',
    priceChange: '1.2%',
  },
];

function ExchangeWidget() {
  return (
    <>
      {DATA.map(item => (
        <ExchangeItem
          key={item.id}
          item={item}
        />
      ))}
    </>
  );
}

export default ExchangeWidget;
