const popData = {
  "1790": { "State": 393751, "County": 11395, "City": null },
  "1800": { "State": 478103, "County": 10439, "City": 122 },
  "1810": { "State": 556526, "County": 14472, "City": null },
  "1820": { "State": 638829, "County": 16895, "City": null },
  "1830": { "State": 737987, "County": 20073, "City": 717 },
  "1840": { "State": 753419, "County": 18273, "City": null },
  "1850": { "State": 869039, "County": 13914, "City": 1065 },
  "1860": { "State": 992622, "County": 17374, "City": 2265 },
  "1870": { "State": 1071361, "County": 24299, "City": 4473 },
  "1880": { "State": 1399750, "County": 34175, "City": 7094 },
  "1890": { "State": 1617949, "County": 42673, "City": 11557 },
  "1900": { "State": 1893810, "County": 55268, "City": 18091 },
  "1910": { "State": 2206287, "County": 67031, "City": 34014 },
  "1920": { "State": 2559123, "County": 80695, "City": 46388 },
  "1930": { "State": 3170276, "County": 127971, "City": 82675 },
  "1940": { "State": 3571623, "County": 151826, "City": 100899 },
  "1950": { "State": 4061929, "County": 197052, "City": 134042 },
  "1960": { "State": 4556155, "County": 272111, "City": 201564 },
  "1970": { "State": 5082059, "County": 354656, "City": 241420 },
  "1980": { "State": 5881766, "County": 404270, "City": 315474 },
  "1990": { "State": 6628637, "County": 511433, "City": 395934 },
  "1995": { "State": 7308907, "County": 596036, "City": 473355 },
  "2000": { "State": 8046668, "County": 695454, "City": 540828 },
  "2005": { "State": 8705407, "County": 796372, "City": 651101 },
  "2010": { "State": 9535688, "County": 919628, "City": 731424 },
  "2015": { "State": 10042802, "County": 1034049, "City": 827097 },
  "2020": { "State": 10439388, "County": 1115482, "City": 874579 },
  "2025": { "State": 11197968, "County": 1233383, "City": 964784 }
};
const townData=
{
  "1880": {
    "Davidson": 391,
    "Matthews": 191,
    "Pineville": 300
  },
  "1890": {
    "Davidson": 481,
    "Huntersville": 431,
    "Matthews": 335
  },
  "1900": {
    "Davidson": 904,
    "Huntersville": 533,
    "Matthews": 378,
    "Mint Hill": 192,
    "Pineville": 585
  },
  "1910": {
    "Cornelius": 833,
    "Davidson": 1056,
    "Huntersville": 591,
    "Matthews": 396,
    "Pineville": 688
  },
  "1920": {
    "Cornelius": 1141,
    "Davidson": 1156,
    "Huntersville": 833,
    "Matthews": 310,
    "Pineville": 650
  },
  "1930": {
    "Cornelius": 1230,
    "Davidson": 1445,
    "Huntersville": 800,
    "Matthews": 454,
    "Pineville": 1108
  },
  "1940": {
    "Cornelius": 1195,
    "Davidson": 1550,
    "Huntersville": 763,
    "Matthews": 486,
    "Pineville": 1144
  },
  "1950": {
    "Cornelius": 1548,
    "Davidson": 2423,
    "Huntersville": 916,
    "Matthews": 589,
    "Pineville": 1373
  },
  "1960": {
    "Cornelius": 1444,
    "Davidson": 2573,
    "Huntersville": 1004,
    "Matthews": 609,
    "Pineville": 1514
  },
  "1970": {
    "Cornelius": 1296,
    "Davidson": 2931,
    "Huntersville": 1538,
    "Matthews": 783,
    "Pineville": 1948
  },
  "1980": {
    "Cornelius": 1460,
    "Davidson": 3241,
    "Huntersville": 1294,
    "Matthews": 1648,
    "Mint Hill": 7915,
    "Pineville": 1525
  },
  "1990": {
    "Cornelius": 2581,
    "Davidson": 4046,
    "Huntersville": 3014,
    "Matthews": 13651,
    "Mint Hill": 11567,
    "Pineville": 2970
  },
  "2000": {
    "Cornelius": 11969,
    "Davidson": 7139,
    "Huntersville": 24960,
    "Matthews": 22127,
    "Mint Hill": 14922,
    "Pineville": 3449
  },
  "2005": {
    "Cornelius": 20414,
    "Davidson": 8890,
    "Huntersville": 36544,
    "Matthews": 25327,
    "Mint Hill": 18668,
    "Pineville": 6440
  },
  "2010": {
    "Cornelius": 24866,
    "Davidson": 10944,
    "Huntersville": 46773,
    "Matthews": 27198,
    "Mint Hill": 22722,
    "Pineville": 7479
  },
  "2015": {
    "Cornelius": 28136,
    "Davidson": 12189,
    "Huntersville": 53030,
    "Matthews": 30788,
    "Mint Hill": 25583,
    "Pineville": 8411
  },
  "2020": {
    "Cornelius": 31412,
    "Davidson": 15106,
    "Huntersville": 61376,
    "Matthews": 29435,
    "Mint Hill": 26450,
    "Pineville": 10602
  },
  "2025": {
    "Cornelius": 35094,
    "Davidson": 16662,
    "Huntersville": 68535,
    "Matthews": 32769,
    "Mint Hill": 29476,
    "Pineville": 11851
  }
}
function interpolateField(field, year) {
  const availableYears = Object.keys(popData)
    .map(Number)
    .filter(candidate => typeof popData[candidate][field] === "number")
    .sort((a, b) => a - b);

  const before = availableYears.filter(candidate => candidate <= year).pop();
  const after = availableYears.find(candidate => candidate >= year);

  if (before == null && after == null) return null;
  if (before == null) return popData[after][field];

  if (after == null) {
    const previous = availableYears.filter(candidate => candidate < before).pop();
    if (previous == null) return popData[before][field];
    const amount = (year - before) / (before - previous);
    return Math.round(
      popData[before][field] + (popData[before][field] - popData[previous][field]) * amount
    );
  }

  if (before === after) return popData[before][field];

  const amount = (year - before) / (after - before);
  return Math.round(
    popData[before][field] + (popData[after][field] - popData[before][field]) * amount
  );
}

function getPopulationForYear(year) {
  if (!Number.isInteger(year) || year < 1790 || year > 2030) {
    return { "County": null, "City": null, "State": null };
  }

  if (popData[year]) {
    return popData[year];
  }

  return {
    "State": interpolateField("State", year),
    "County": interpolateField("County", year),
    "City": interpolateField("City", year)
  };
}