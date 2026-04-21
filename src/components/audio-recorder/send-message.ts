import { handleSendMediaMessage } from 'lib/mirrorfly-utils';
import type { MessageMetaData } from 'types/mf-sdk';


export async function sendAudioMessage({
  metadata,
  chatUser,
  fileDetails,
}: {
  metadata: MessageMetaData,
  chatUser: string;
  fileDetails: any
}) {
  try {
    const updatedFile = {
      fileDetails,
    };

    const messageData = {
      messageType: 'media',
      content: [updatedFile],
      chatUser,
      metadata,
    };

    await handleSendMediaMessage(messageData);
  } catch (error) {
    console.log(error);
  }
}
