import { Source } from 'react-native-fast-image';
import { lineDataItem } from 'react-native-gifted-charts';

export type WalletAssetType = {
  id: string;
  name: string;
  shortName: string;
  value: string;
  currency: string,
  priceChange: {
    type: string,
    value: string;
    percentage: number,
  },
  imageUrl: Source;
  chartData: lineDataItem[],
};

export const WALLET_ASSETS_DATA: WalletAssetType[] = [
  {
    id: '0',
    name: 'Alemx',
    shortName: 'ALEM',
    value: '3,176.36',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 0.99,
    },
    imageUrl: require('assets/images/logo-token.jpeg'),
    chartData: [
      { value: 0 },
      { value: 20 },
      { value: 18 },
      { value: 40 },
      { value: 36 },
      { value: 60 },
      { value: 54 },
      { value: 85 },
    ],
  },
  {
    id: '1',
    name: 'Bitcoin',
    shortName: 'BTC',
    value: '66,424.69',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 1.11,
    },
    imageUrl: require('assets/images/bitcoin.png'),
    chartData: [
      { value: 0 },
      { value: 20 },
      { value: 18 },
      { value: 40 },
      { value: 36 },
      { value: 60 },
      { value: 54 },
      { value: 85 },
    ],
  },
];
