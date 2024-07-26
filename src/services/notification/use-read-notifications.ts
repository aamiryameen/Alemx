import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


async function readNotifications(ids: string[]) {
  await client.post(NotificationConfig.read, {
    ids,
  });
}

function useReadNotifications() {
  return useMutation({
    mutationFn: readNotifications,
  });
}

export default useReadNotifications;
