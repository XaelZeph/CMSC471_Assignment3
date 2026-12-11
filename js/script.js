(function () { // while debugging, decided to wrap whole thing in a function to prevent clashing variables with teammates' other scripts
  const margin = {top: 40, right: 45, bottom: 60, left: 60};

  // Larger SVG coordinate space for bigger plots inside each 2x2 cell
  const width = 1000;
  const height = 820;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const lifeExp = "Life expectancy"; // combine CSV has no space
  const socioeco = [
    "Schooling",
    "Total expenditure",
    "Income composition of resources",
    "GDP"
  ];

  // fields where 0 values shouldn't be plotted or pull down the scale
  const zeroExcludedFields = new Set([
    "Schooling",
    "Income composition of resources",
    "GDP"
  ]);

  const chartLabels = { // better names for the plot titles
    "Schooling": "Schooling (Years)",
    "Total expenditure": "Health Expenditure as % of Total Expenditure",
    "Income composition of resources": "Income Composition (HDI)",
    "GDP": "GDP per Capita (USD)"
  };

  // keep vars at this level so that updateVis() can redraw all plots easily
  let charts = []; // stores {field, plotGroup, xScale} for each scatterplot
  let yScale; // shared life expectancy y-scale across all 4 plots

  function avgField(rows, field) {
    return d3.mean(rows, d => d[field]);
  }

  function formatValue(val) {
    return Number.isFinite(val) ? val.toFixed(2) : "N/A"; // to 2 decimal places
  }

  function isValidPlotValue(field, val) { // filter out NaNs and 0s on excluded fields
    if (!Number.isFinite(val)) return false;
    if (zeroExcludedFields.has(field) && val <= 0) return false;
    return true;
  }

  function renderControls() { // build slider, reset button, and legend before #grid
    const container = d3.select("#controls-container");

    const controls = container.append("div")
      .attr("class", "controls");

    const label = controls.append("label")
      .attr("for", "year-slider");

    label.append("span").text("Year: ");
    label.append("span")
      .attr("id", "year-label")
      .text("2000–2015 Avg");

    controls.append("input")
      .attr("id", "year-slider")
      .attr("type", "range")
      .attr("min", 2000)
      .attr("max", 2015)
      .attr("step", 1)
      .attr("value", 2000);

    controls.append("button")
      .attr("id", "reset-btn")
      .attr("type", "button")
      .text("Return to Averaged Over Years");

    const legend = container.append("div") // status color legend matching circle fills
      .style("display", "flex")
      .style("justify-content", "flex-end")
      .style("align-items", "center")
      .style("gap", "14px")
      .style("margin-right", "40px");

    const legendItems = [ // for mapping econ. status to color (blue = developed, orange = developing)
      {label: "Developed", color: "#2b6cb0"},
      {label: "Developing", color: "#dd6b20"}
    ];

    legendItems.forEach(item => {
      const entry = legend.append("span");
      entry.append("span")
        .style("display", "inline-block")
        .style("width", "10px")
        .style("height", "10px")
        .style("border-radius", "50%")
        .style("background", item.color)
        .style("margin-right", "4px");
      entry.append("span").text(item.label);
    });
  }

  // updateVis very similar to the lab bubble plot. here only redraws the points + tooltips since axes (names and ranges) are fixed for this viz
  function updateVis(rows) {
    if (!rows) return;

    const tooltip = d3.select("#tooltip");

    charts.forEach(({field, plotGroup, xScale}) => {
      // drop rows with missing x/y values, or 0s for schooling, income index, and GDP
      const validRows = rows.filter(
        d => isValidPlotValue(field, d[field]) && Number.isFinite(d[lifeExp])
      );

      console.log(field, "validRows:", validRows.length); // debug

      plotGroup.selectAll("circle")
        .data(validRows, d => d.Country)
        .join("circle")
        .attr("cx", d => xScale(d[field]))
        .attr("cy", d => yScale(d[lifeExp]))
        .attr("r", 5)
        .attr("fill", d => d.Status === "Developed" ? "#2b6cb0" : "#dd6b20") // blue for developed; orange for developing
        .attr("opacity", 0.75)
        .on("mouseover", function (event, d) {
          d3.select(this).attr("stroke", "#000").attr("stroke-width", 1.5);

          // Tooltip contains country name, status, life expectancy, and the socioeconomic factor from that plot
          tooltip
            .style("display", "block")
            .html(
              `<strong>${d.Country}</strong><br>` +
              `Status: ${d.Status || "Unknown"}<br>` +
              `Life Expectancy: ${formatValue(d[lifeExp])}<br>` +
              `${chartLabels[field]}: ${formatValue(d[field])}`
            )
            .style("left", `${event.pageX + 12}px`)
            .style("top", `${event.pageY - 24}px`);
        })
        .on("mousemove", function (event) {
          tooltip
            .style("left", `${event.pageX + 12}px`)
            .style("top", `${event.pageY - 24}px`);
        })
        .on("mouseout", function () {
          d3.select(this).attr("stroke", "none");
          tooltip.style("display", "none");
        });
    });
  }

  function init() { // axes, labels, svgs all defined here and aren't redrawn
    renderControls(); // create controls before loading data

    d3.csv("data/Life Expectancy Data.csv").then(data => {
      // only the ones I need for my plots
      const numericCols = ["Year", lifeExp, "Total expenditure", "GDP", "Income composition of resources", "Schooling"];

      data.forEach(d => { // convert appropriate data to numeric; NaN if string is empty
        numericCols.forEach(col => {
          d[col] = d[col] === "" ? NaN : +d[col];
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

      const grid = d3.select("#grid"); // will do 2 x 2 grid (4 plots, one per factor)

      // create a common y scale for all 4 plots based on range of life expectancy across dataset
      const allLifeExp = [
        // https://www.w3schools.com/jsref/jsref_array_spread.asp
        ...data.map(d => d[lifeExp]), // pull all life exps from original rows
        ...avgOverYears.map(d => d[lifeExp]) // same but from averages
      ].filter(Number.isFinite);

      yScale = d3.scaleLinear()
        .domain(d3.extent(allLifeExp))
        .nice()
        .range([innerHeight, 0]);

      charts = [];

      socioeco.forEach(field => {
        const label = chartLabels[field];

        const panel = grid.append("div");
        panel.append("h3").text(field === "GDP" ? `${label} (Log Scale)` : label); // display nice name. clearly state log scale for GDP plot

        // viewBox sets internal coordinate size; CSS scales it to fill each grid cell
        const svg = panel.append("svg")
          .attr("viewBox", `0 0 ${width} ${height}`);

        const plotGroup = svg.append("g")
          .attr("transform", `translate(${margin.left}, ${margin.top})`);

        // Per-factor X scale across all rows and country averages
        const allX = [ // same logic as allLifeExp but for the socioeconomic factors
          ...data.map(d => d[field]),
          ...avgOverYears.map(d => d[field])
        ].filter(v => isValidPlotValue(field, v)); // drop 0s on excluded fields so scale isn't pulled down

        const xScale = (field === "GDP" ? d3.scaleLog() : d3.scaleLinear()) // assign log to GDP; linear otherwise
          .domain(d3.extent(allX))
          .nice()
          .range([0, innerWidth]);

        const xAxis = field === "GDP" // if field is GDP, do nice ticks for log scale
          ? d3.axisBottom(xScale).ticks(6, "~s") // clean tick labels like 10, 100, 1k, 10k, 100k
          : d3.axisBottom(xScale); // otherwise standard

        plotGroup.append("g")
          .attr("class", "x-axis")
          .attr("transform", `translate(0, ${innerHeight})`)
          .call(xAxis); // use xAxis so GDP log ticks apply

        plotGroup.append("g")
          .attr("class", "y-axis")
          .call(d3.axisLeft(yScale));

        plotGroup.append("text") // x-axis label
          .attr("class", "axis-label")
          .attr("x", innerWidth / 2)
          .attr("y", innerHeight + 48)
          .attr("text-anchor", "middle")
          .text(field === "GDP" ? `${label} (Log Scale)` : label); // conditional add'n of log scale for GDP plot

        plotGroup.append("text") // life exp (y-axis label)
          .attr("class", "axis-label")
          .attr("transform", "rotate(-90)")
          .attr("x", -innerHeight / 2)
          .attr("y", -48)
          .attr("text-anchor", "middle")
          .text("Life Expectancy (Years)");

        charts.push({field, plotGroup, xScale});
      });

      // default view is the averaged measures over the 2000-2015 timespan
      updateVis(avgOverYears);

      // Year slider with label -- should show the year; sliding should result in seeing countries' corresponding data for that year
      const slider = d3.select("#year-slider");
      const yearLabel = d3.select("#year-label");

      slider.on("input", function () {
        const selectedYear = +this.value;
        yearLabel.text(selectedYear);
        updateVis(byYear.get(selectedYear)); // call to update with that year's data
      });

      // "Reset" button to return to the default label and averaged view
      d3.select("#reset-btn").on("click", function () {
        yearLabel.text("Average over 2000-2015");
        updateVis(avgOverYears);
      });
    });
  }

  init();
})();