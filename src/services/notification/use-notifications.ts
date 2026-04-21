import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import NotificationConfig from 'services/notification/config';
import type { GetNotificationsResponse } from 'types/services/notification';


async function fetchNotifications({ pageParam }: { pageParam: number }) {
  const limit = 100;

  const res = await client.get(NotificationConfig.notification, {
    params: {
      limit,
      last_key: '',
    },
  });

  return res.data as GetNotificationsResponse;
}

function useNotifications() {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.notifications],
    queryFn: fetchNotifications,
    getNextPageParam: ({ data }, _, lastPageParam) => {
      if (!data.last_key) return undefined;

      return lastPageParam + 1;
    },
    initialPageParam: 0,
  });
}

export default useNotifications;
