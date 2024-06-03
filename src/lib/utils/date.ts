import dayjs from 'dayjs';
import az from 'dayjs/locale/az';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc).locale(az);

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
