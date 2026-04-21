import moment from 'moment';

export function getConversationHistoryTime(UTCTime: string) {
  let offset = moment().utcOffset();

  return moment.utc(UTCTime).utcOffset(offset).format('LT');
}

export function changeTimeFormat(time: number) {
  if (!time) {
    return '';
  } else if (time.toString().length === 16) {
    return moment((time / 1000000) * 1000)
      .utc()
      .format('YYYY-MM-DD HH:mm:ss.SSS');
  } else {
    return moment(time).utc().format('YYYY-MM-DD HH:mm:ss.SSS');
  }
}
