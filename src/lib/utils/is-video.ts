export function isVideo(item: string) {
  const isVideoExtension = item
    ? ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv'].some(ext =>
        item.endsWith(ext)
      )
    : false;

  return isVideoExtension;
}
