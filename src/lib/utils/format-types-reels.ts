export function formatSortReelsType(type: string) {
  switch (type) {
    case 'RECOMMENDED':
      return 'Recommended';
    case 'FRIENDS':
      return 'Friends';
    case 'NEAR_YOU':
      return 'Near You';
    case 'MY_REELS':
      return 'My reels';
    case 'SAVE':
      return 'Save';
    case 'NOT_INTERESTED':
      return 'I’m not interested';
    case 'REPORT':
      return 'Report';
    case 'MY_REELS':
      return 'My reels';
    default:
      return type;
  }
}
