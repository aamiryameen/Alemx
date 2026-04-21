import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


async function removeNotifications(ids: string[]) {
  await client.delete(NotificationConfig.remove, {
    data: {
      ids,
    },
  });
}

function useRemoveNotifications() {
  return useMutation({
    mutationFn: removeNotifications,
  });
}

export default useRemoveNotifications;
