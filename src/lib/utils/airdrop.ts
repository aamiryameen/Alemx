export function getAirdropRemainingTime(seconds: number) {
  const airdrop_seconds = 24 * 60 * 60 - seconds;

  const hours = Math.floor(airdrop_seconds / 3600);

  const remainingAfterHours = airdrop_seconds % 3600;

  const minutes = Math.floor(remainingAfterHours / 60);

  const remainingSeconds = remainingAfterHours % 60;

  return `${hours} hours ${minutes} minutes ${remainingSeconds} seconds`;
}
