import React from 'react';
import ExchangeItem, { ExchangeItemType } from './exchange-item';


const DATA: ExchangeItemType[] = [
  {
    id: '0',
    source: require('../../../../../../assets/images/bitcoin.png'),
    name: 'Bitcoin',
    shortName: 'BTC',
    price: '$66,424.69',
    priceChange: '+1.11%',
  },
  {
    id: '1',
    source: require('../../../../../../assets/images/eth.png'),
    name: 'Ethereum',
    shortName: 'ETH',
    price: '$3,176.36',
    priceChange: '+0.99%',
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
