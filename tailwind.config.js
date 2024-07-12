/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        'sf-regular' : 'SFRounded-Regular',
        'sf-medium' : 'SFRounded-Medium',
        'sf-semibold' : 'SFRounded-Semibold', 
      },
      colors: {
        'primary': '#9A2337',
        'primary-bg': '#15161A',
        'secondary': '#01C087',
        'black': '#212226',
        'light-blue': '#68A4FF',
        'red': '#9A2339',
        'txt-lm-primary': '#212226',
        'txt-lm-secondary': '#17181B',
        'txt-lm-tertiary': '#67686E',
        'txt-dm-primary': '#E3E5ED',
        'txt-dm-secondary': '#909299',
        'txt-dm-tertiary': '#67686E',
        'txt-dm-fourth': '#A4A6AF',
        'black-80': '#A4A6AF',
        'black-50': '#67686E',
        'black-70': '#3D3E42',
        'black-30': '#909299',
        'black-20': '#292A2C',
        'gray-90': '#B9BBC5',
        'gray-85': '#D9D9D9',
        'gray-80': '#A4A6AF',
        'gray-50': '#67686E',
        'gray-30': '#3D3E42',
        'gray-20': '#292A2C',
        'lm-primary': '#FFFFFF',
        'lm-secondary': 'F5F5F5',
        'dm-primary': '#181A1F',
        'dm-secondary': '#15161A',
        'dm-tertiary': '#23262D',
        'brdr-primary-lm': '#393939',
        'brdr-primary-dm': '#1E2026',
      },
      fontSize: {
        'sm': ['13px', {
          lineHeight: '18px'
        }],
        'base': ['15px', {
          lineHeight: '20px'
        }],
        'lg': ['17px', {
          lineHeight: '24px'
        }],
        'xl': ['19px', {
          lineHeight: '24px'
        }],
        '2xl': ['24px', {
          lineHeight: '28px'
        }],
        '3xl': ['30px', {
          lineHeight: '30px'
        }],
      },
    },
  },
  plugins: [],
}
