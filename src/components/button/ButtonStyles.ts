const ButtonStyles = {
  'primary': {
    touchable: 'bg-primary',
    text: 'text-white',
  },
  'primary-outlined': {
    touchable: 'border border-primary',
    text: 'text-white',
  },
  'error': {
    touchable: 'bg-red',
    text: 'text-white',
  }
} as const;

export default ButtonStyles;
