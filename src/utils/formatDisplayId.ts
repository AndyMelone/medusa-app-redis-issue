export const formatDisplayId = (dateStr: string, displayId: number): string => {
  const [dayStr, monthStr, yearStr] = dateStr.split("/");
  const day = parseInt(dayStr, 10);
  const month = parseInt(monthStr, 10);
  const year = parseInt(yearStr, 10) % 100;

  const monthCodes = [
    "JA",
    "FE",
    "MR",
    "AL",
    "MA",
    "JN",
    "JL",
    "AU",
    "SE",
    "OC",
    "NO",
    "DE",
  ];

  const mm = monthCodes[month - 1];
  const jj = String(day).padStart(2, "0");
  const yy = String(year).padStart(2, "0");
  const paddedId = String(displayId).padStart(4, "0");

  return `${mm}${jj}${yy}/${paddedId}`;
};
