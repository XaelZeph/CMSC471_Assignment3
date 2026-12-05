
(function() {

    const margin = { top: 60, right: 40, bottom: 60, left: 65 };
    const width = 950 - margin.left - margin.right;
    const height = 450 - margin.top - margin.bottom;

    const svg = d3.select("#hep_b_chart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.csv("data/Life Expectancy Data.csv").then(function(data) {

        // Keep only developed countries with valid Hepatitis B data
        const developed = data.filter(d =>
            d.Status.trim() === "Developed" &&
            d["Hepatitis B"] !== "" &&
            Number.isFinite(+d["Hepatitis B"])
        );

        // Calculate average vaccination coverage for each year
        const yearlyAverage = Array.from(
            d3.rollup(
                developed,
                v => d3.mean(v, d => +d["Hepatitis B"]),
                d => +d.Year
            ),
            ([year, average]) => ({
                year: year,
                average: average
            })
        ).sort((a, b) => a.year - b.year);

        // Scales
        const xScale = d3.scaleBand()
            .domain(yearlyAverage.map(d => d.year))
            .range([0, width])
            .padding(0.2);

        const yScale = d3.scaleLinear()
            .domain([0, 100])
            .range([height, 0]);

        // Title
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", -30)
            .attr("text-anchor", "middle")
            .style("font-size", "21px")
            .style("font-weight", "bold")
            .text("Hepatitis B Vaccination Coverage in Developed Countries");

        // Subtitle
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", -8)
            .attr("text-anchor", "middle")
            .style("font-size", "13px")
            .style("fill", "gray")
            .text("Average immunization coverage by year");

        // Bars
        svg.selectAll(".bar")
            .data(yearlyAverage)
            .enter()
            .append("rect")
            .attr("class", "bar")
            .attr("x", d => xScale(d.year))
            .attr("y", d => yScale(d.average))
            .attr("width", xScale.bandwidth())
            .attr("height", d => height - yScale(d.average))
            .attr("fill", "#377EB8")
            .append("title")
            .text(d => `${d.year}: ${d.average.toFixed(1)}%`);

        // X axis
        svg.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(xScale)
                .tickValues(yearlyAverage
                    .filter((d, i) => i % 2 === 0)
                    .map(d => d.year)
                )
            );

        // Y axis
        svg.append("g")
            .call(d3.axisLeft(yScale)
                .ticks(10)
                .tickFormat(d => d + "%")
            );

        // Axis labels
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", height + 48)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .text("Year");

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", -48)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .text("Hepatitis B Vaccination Coverage (%)");

    });

})();
