export function extractLinkData(message: string) {
  try {
    const jsonString = message.replace('post-share-link', '');
    const parsedData = JSON.parse(jsonString.trim());
    return {
      id: parsedData.id || null,
      icon: parsedData.icon || null
    };
  } catch (error) {
    console.error('Error parse JSON:', error);
    return { id: null, icon: null };
  }
}
