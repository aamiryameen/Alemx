import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

export function getFullDate(date: Date) {
  return dayjs(date).format('DD.MM.YYYY');
}

export function getDateForBirthdate(date: Date) {
  return dayjs(date).format('DD-MM-YYYY');
}
