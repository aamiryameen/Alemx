export function isFile(url: string) {
  const fileExtensions = /\.(pdf|docx|xlsx|txt)$/i;
  return fileExtensions.test(url);
}
