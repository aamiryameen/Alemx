import dayjs from 'dayjs';
import en from 'dayjs/locale/en';
import relativeTime from 'dayjs/plugin/relativeTime'
import utc from 'dayjs/plugin/utc';

dayjs.extend(relativeTime);
dayjs.extend(utc).locale(en);

export function getFullDate(date: Date) {
  return dayjs(date).format('DD.MM.YYYY');
}

export function getDateForBirthdate(date: Date) {
  return dayjs(date).format('DD-MM-YYYY');
}

export function createDateFromBirthdate(date: string) {
  if (!date) return;

  const birthDate = new Date(Number(date?.slice(6,10)), Number(date?.slice(3,5)), Number(date?.slice(0,2)));

  return dayjs(birthDate).toDate();
}

export function getLeftDaysForEarning(created: number) {
  const now = dayjs();
  const date = dayjs.unix(created);
  const differenceInDays = now.diff(date, 'day');

  return 365 - (differenceInDays ?? 0);
}

export function getNofificationCreatedDate(created: number) {
  const date = dayjs.unix(created);

  return dayjs(date).fromNow();
}

export function getLeftDateFromSeconds(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `check again in ${minutes && minutes > 0 ? `${minutes} min` : ''} ${remainingSeconds} sec`;
}
