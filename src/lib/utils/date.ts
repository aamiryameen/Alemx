import dayjs from 'dayjs';
import en from 'dayjs/locale/en';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

import type { MFChatMessage } from 'types/mf-sdk';

dayjs.extend(relativeTime);
dayjs.extend(timezone);
dayjs.extend(utc).locale(en);

export function getFullDate(date: Date | null) {
  if (!date) return '';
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

export function checkIfSameDay(currentDate: string, previousDate: string) {
  return dayjs(currentDate).isSame(dayjs(previousDate), 'day');
}

export function getDateForSectionHeader(date: string) {
  const currentDate = dayjs();
  const targetDate = dayjs(date, { format: 'YYYY-MM-DD' });
  const isPast7Days = currentDate.diff(targetDate, 'day') <= 6;

  if (!isPast7Days) {
    return targetDate.format('DD MMM YYYY');
  }

  if (currentDate.isSame(targetDate, 'day')) {
    return 'today';
  } else if (currentDate.subtract(1, 'day').isSame(targetDate, 'day')) {
    return 'yesterday';
  } else {
    return targetDate.format('dddd');
  }
}

export function modifyAsSectionData(messages: MFChatMessage[]) {
  const modifiedData: (MFChatMessage | string)[] = [];
  let lastAddedDate: string | undefined = undefined;

  for (let i = messages.length - 1; i >= 0; i--) {
    const current = messages[i];
    const currentDate = current?.createdAt;

    if (!lastAddedDate || !checkIfSameDay(lastAddedDate, currentDate!)) {
      modifiedData.push(currentDate!);
      lastAddedDate = currentDate;
    }

    modifiedData.push(current!);
  }

  return modifiedData.reverse();
}

export function getUserLastSeen(seconds: number) {
  const lastOnlineDate = dayjs().subtract(seconds, 'seconds');

  const currentDate = dayjs();
  const targetDate = dayjs(seconds == 0 ? currentDate : lastOnlineDate, {
    format: 'YYYY-MM-DD'
  });

  if (currentDate.isSame(targetDate, 'day')) {
    return lastOnlineDate.format('h:mm A');
  } else {
    return lastOnlineDate.format('MMM D [at] h:mm A');
  }
}

export function millisToMinutesAndSeconds(milliseconds: number) {
  let minutes = Math.floor(milliseconds / 60000);

  // @ts-ignore
  let seconds = parseInt((milliseconds % 60000) / 1000, 10);
  return (
    (minutes < 10 ? '0' : '') +
    minutes +
    ':' +
    (seconds < 10 ? '0' : '') +
    seconds
  );
}

export function getConversationHistoryTime(UTCTime: string) {
  let offset = dayjs().utcOffset();

  return dayjs.utc(UTCTime).utcOffset(offset).format('LT');
}

export function changeTimeFormat(time: number) {
  if (!time) {
    return '';
  } else if (time.toString().length === 16) {
    return dayjs((time / 1000000) * 1000)
      .utc()
      .format('YYYY-MM-DD HH:mm:ss.SSS');
  } else {
    return dayjs(time).utc().format('YYYY-MM-DD HH:mm:ss.SSS');
  }
}

export function getBirthdateAge(date: Date) {
  const today = new Date();
  const birthDate = new Date(date);

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

export function timeAgo(dateString: string) {
  const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return dayjs.utc(dateString).tz(userTimezone).fromNow(false);
}

export function formatFilterDate(inputDate: string): string {
  const date = new Date(inputDate);

  date.setUTCFullYear(date.getUTCFullYear());

  const day = date.getUTCDate();
  const month = date.toLocaleString('en-US', {
    month: 'short',
    timeZone: 'UTC'
  });
  const year = date.getUTCFullYear();

  return `${day} ${month} ${year}`;
}

export function formatDateToCustomFormat(date: Date | null): string {
  if (!date) {
    return '';
  }

  const formattedDate = dayjs(date);
  return formattedDate.format('DD-MM-YYYY');
}

export function formatDateReelsComments(input: string): string {
  const parsed = dayjs(input);
  return parsed.format('MMM D, HH:mm');
}

export function formatDraftDate(input: string): string {
  const offsetMinutes = new Date().getTimezoneOffset();

  const offsetHours = -offsetMinutes / 60;
  const newDate = dayjs(input).add(offsetHours, 'hour');

  const parsed = dayjs(newDate);

  return parsed.format('MMM D, HH:mm');
}

export function formatReelPublishDate(date: Date) {
  const now = dayjs();
  const target = dayjs(date);

  if (target.isSame(now.add(1, 'day'), 'day')) {
    return `Tomorrow at ${target.format('HH:mm')}`;
  } else if (target.isSame(now, 'day')) {
    return `Today at ${target.format('HH:mm')}`;
  } else {
    return target.format('MMM D HH:mm'); // Apr 21 09:41
  }
}

export function formatDateForStatReel(dateStr: string): string {
  const date = dayjs(dateStr);
  if (!date.isValid()) {
    throw new Error('Invalid date string');
  }
  return date.format('MMMM D, YYYY');
}
