const margin = {top: 80, right: 45, bottom: 60, left: 45};

const totalWidth = 1000;

const width = 800;
const height = 600;

const innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;

const lifeExp = "Life expectancy "; // keeping weird space from CSV -- will rename
const socioeco = [
  "Schooling",
  "percentage expenditure",
  "Income composition of resources",
  "GDP"
];

function avgField(rows, field) {
    return d3.mean(rows, d => d[field]);
}

function init() {
  d3.csv("data/Life Expectancy Data.csv").then(data => {
    data.forEach(d => { // convert appropriate data to numeric; NaN if string is empty
      d.Year = +d.Year;
      d[lifeExp] = d[lifeExp] === "" ? NaN : +d[lifeExp];

      socioeco.forEach(s => {
        d[s] = d[s] === "" ? NaN : +d[s];
      });
    });

    const grouped = d3.group(data, d => d.Country); // create map with key = country and value = all rows for the country

    const avgOverYears = Array.from(grouped, ([country, rows]) => {
      const item = {
        Country: country,
        Status: rows[0].Status,
        [lifeExp]: avgField(rows, lifeExp) // retrieve avg. life exp. for country over 2000-2015 timespan
      };

      socioeco.forEach(s => {
        item[s] = avgField(rows, s); // avg. the factor measure too
      });

      return item;
    });

    const byYear = d3.group(data, d => d.Year); // prep by year too for slider
  
    console.log("Averaged countries:", avgOverYears.length, avgOverYears);
    console.log("Sample year (2005) rows:", byYear.get(2005));

    });
}

init();