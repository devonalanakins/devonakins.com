const minute = 60;
const hour = 60 * minute;
const day = 24 * hour;

export function christmasCountdown(now) {
  const year = now.getFullYear();
  const isChristmas = now.getMonth() === 11 && now.getDate() === 25;
  const targetYear = now.getMonth() === 11 && now.getDate() > 25 ? year + 1 : year;
  const target = new Date(targetYear, 11, 25);
  // Round up so the display never reaches zero before local midnight.
  const total = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 1000));
  return {
    isChristmas,
    targetYear,
    days: Math.floor(total / day),
    hours: Math.floor(total / hour) % 24,
    minutes: Math.floor(total / minute) % 60,
    seconds: total % 60,
  };
}
