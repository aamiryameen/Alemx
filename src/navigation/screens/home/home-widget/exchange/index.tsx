import React from 'react';
import ExchangeItem, { ExchangeItemType } from './exchange-item';


const DATA: ExchangeItemType[] = [
  {
    id: '0',
    source: require('assets/images/bitcoin.png'),
    name: 'Bitcoin',
    shortName: 'BTC',
    price: '$57,448.20',
    priceChange: '+1.11%',
  },
  {
    id: '1',
    source: require('assets/images/eth.png'),
    name: 'Ethereum',
    shortName: 'ETH',
    price: '$3,073.83',
    priceChange: '+0.99%',
  },
  {
    id: '2',
    source: require('assets/images/solana.webp'),
    name: 'Solana',
    shortName: 'SOL',
    price: '$143,04',
    priceChange: '+5.12%',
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
