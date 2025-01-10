import dayjs from 'dayjs';
import en from 'dayjs/locale/en';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(relativeTime);
dayjs.extend(timezone);
dayjs.extend(utc).locale(en);

export function getFullDate(date: Date) {
  return dayjs(date).format('DD.MM.YYYY');
}

export function getDateForBirthdate(date: Date) {
  return dayjs(date).format('DD-MM-YYYY');
}

export function createDateFromBirthdate(dateString: string) {
  if (!dateString) return;

  const [day, month, year] = dateString.split('-');

  const birthDate = new Date(Number(year), Number(month) - 1, Number(day));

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

  return `check again in ${
    minutes && minutes > 0 ? `${minutes} min` : ''
  } ${remainingSeconds} sec`;
}

export function getFormattedRecentChatDate(timestamp: number) {
  const date = dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss');
  return dayjs(date).fromNow(true);
}

export function getDateInfoToStory(date: Date) {
  const day = dayjs(date).date();
  const month = dayjs(date).format('MMM').toUpperCase();

  return { day, month };
}
