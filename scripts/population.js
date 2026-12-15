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