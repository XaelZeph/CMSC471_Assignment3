//src https://github.com/matmut248/StarCoordinates/blob/master/README.md
(function() {
        
    var margin = {top: 20, right: 20, bottom: 100, left: 40}; // to memorize the margins

    // screen is 800 x 300
    // actual drawing leaves a margin around
    // width and height are the size of the actual drawing
    //
    var width = 1000 - margin.left - margin.right;
    var height = 800 - margin.top - margin.bottom;

    // slider + year label sit above the svg
    var controls = d3.select("#star_coord").append("div")
        .style("margin", "10px 0 0 " + margin.left + "px")
        .style("font-family", "sans-serif");

    var yearLabel = controls.append("span")
        .style("font-size", "22px")
        .style("font-weight", "bold")
        .style("margin-right", "12px");

    var slider = controls.append("input")
        .attr("type", "range")
        .attr("step", 1)
        .style("width", "500px")
        .style("vertical-align", "middle");

    var outerSvg = d3.select("#star_coord").append("svg")
        .attr("width", width + margin.left + margin.right)     // i.e., 800 again 
        .attr("height", height - 100 + margin.top + margin.bottom)
        .attr("viewBox", [0, 0, width, height])
        .attr("style", "max-width: 100%; height: auto;");  // i.e., 200 again

    var svg = outerSvg.append("g");                            // g is a group

    var star = svg.append("g")
        //.attr("transform", "translate(" + margin.left + "," + margin.top + ")");   
        .attr("transform", "translate(580, 500)");                                                 

    var annotations = svg.append("g")
        .attr("transform", "translate(500, 400)");

    enclosure = star.append("ellipse");
    
    enclosure
        .attr("cx", 35)     
        .attr("cy", -5) 
        .attr("rx", 35)  
        .attr("ry", 20)
        .attr("fill", "#377eb853")
        .attr("stroke", "#377EB8")
        .attr("transform", "rotate(-45)");

    

    d3.csv("data/Life Expectancy Data.csv").then(function(data) {

        // Variables used in Star Coordinates
        var variables = [
            " HIV/AIDS",
            "Measles ",
            // "Hepatitis B",
            "Polio",
            "Diphtheria "
        ];

        // debug statements
        // console.log("Total CSV rows:", data.length);
        // console.log("Missing values by variable:");

        variables.forEach(function(variable) {
            var missing = data.filter(d =>
                d[variable] == null || d[variable].trim() === ""
            ).length;

            // console.log(
            //     variable.trim() + ": " + missing +
            //     " (" + (missing / data.length * 100).toFixed(2) + "%)"
            // );
        });

        // filter out null values here
        var dataset = data.filter(d => variables.every(col =>
            d[col] != null && d[col].trim() !== "" && Number.isFinite(+d[col])
        ))
        .map(d => ({
            country: d.Country,
            year: +d.Year,
            status: d.Status,

            x1: +d[" HIV/AIDS"],
            x2: +d["Measles "],
            x3: 100 - (+d["Polio"]),
            x4: 100 - (+d["Diphtheria "])
        }));

        // years available in the data (for the slider)
        var years = Array.from(new Set(dataset.map(d => d.year))).sort(d3.ascending);
        var minYear = years[0];
        var maxYear = years[years.length - 1];
        var currentYear = maxYear;

        // uhhh the angles for star coordinates
        angle = (50*Math.PI) / 180 
        offset = (15 * Math.PI)/180 - (90 * Math.PI)/180
        var angles = [offset, angle + offset, 2*angle + offset, 3*angle + offset]


        // country currently selected (stays selected when the year changes)
        var selectedCountry = null;
        
        function vector_sum_x(d, sum) {
            let x1 = x1Scale(d.x1) * Math.sin(angles[0]);
            let x2 = x2Scale(d.x2) * Math.sin(angles[1]);
            let x3 = x3Scale(d.x3) * Math.sin(angles[2]);
            let x4 = x4Scale(d.x4) * Math.sin(angles[3]);
        
            switch(sum) {
                case 0: return 0;
                case 1: return x1;
                case 2: return x1 + x2;
                case 3: return x1 + x2 + x3;
                case 4: return x1 + x2 + x3 + x4;
            }
        }

        function vector_sum_y(d, sum) {
            let x1 = x1Scale(d.x1) * Math.cos(angles[0]);
            let x2 = x2Scale(d.x2) * Math.cos(angles[1]);
            let x3 = x3Scale(d.x3) * Math.cos(angles[2]);
            let x4 = x4Scale(d.x4) * Math.cos(angles[3]);
        
            switch(sum) {
                case 0: return 0;
                case 1: return -x1;
                case 2: return -(x1 + x2);
                case 3: return -(x1 + x2 + x3);
                case 4: return -(x1 + x2 + x3 + x4);
            }
        }

        // scales use the whole dataset (all years) so they stay fixed when the slider moves
        var x1Scale = d3.scaleLinear()
            .domain([0, d3.max(dataset, d => d.x1)])
            .range([0, 300]);

        var x2Scale = d3.scaleLinear()
            .domain([0, d3.max(dataset, d => d.x2)])
            .range([0, 300]);

        var x3Scale = d3.scaleLinear()
            .domain([0, 100])
            .range([0, 300]);

        var x4Scale = d3.scaleLinear()
            .domain([0, 100])
            .range([0, 300]);

        let axis1Generator = d3.axisTop(x1Scale);
        let axis2Generator = d3.axisTop(x2Scale).ticks(4);
        let axis3Generator = d3.axisTop(x3Scale);
        let axis4Generator = d3.axisTop(x4Scale);

        var axis1 = star.append("g")
            .attr("class", "axis 1")
            .attr("transform", `rotate(${-90 + (angles[0] * 180)/Math.PI})`)
            .call(axis1Generator);


        axis1.select(".tick").remove()

        axis1.selectAll("text")
            .attr("dx", "0em")
            .attr("dy", "2.6em")
            .attr("transform", "rotate(180)");

        var axis2 = star.append("g")
            .attr("class", "axis 2")
            .attr("transform", `rotate(${-90 + (angles[1] * 180)/Math.PI})`)
            .call(axis2Generator);


        axis2.selectAll("text")
                .style("text-anchor", "end")
                .attr("dx", "-0.8em")
                .attr("dy", "1.2em")
                .attr("transform", "rotate(90)");

        var axis3 = star.append("g")
            .attr("class", "axis 3")
            .attr("transform", `rotate(${-90 + (angles[2] * 180)/Math.PI})`)
            .call(axis3Generator);

        axis3.select(".tick").remove()

        var axis4 = star.append("g")
            .attr("class", "axis 4")
            .attr("transform", `rotate(${-90 + (angles[3] * 180)/Math.PI})`)
            .call(axis4Generator);

        axis4.selectAll("line")
                .style("text-anchor", "end")
                .attr("transform", "rotate(180)");

        axis4.selectAll("text")
                .style("text-anchor", "end")
                .attr("dx", ".6em")
                .attr("dy", "2.6em");

        axis4.select(".tick").remove()

        annotations.append("text")
            .attr("class", "HIV/AIDS deaths")
            .attr("y", (315))
            .attr('transform', 'translate(' + -650 + ',' + -50 + ') rotate(-75)')
            .text("HIV/AIDS deaths")
            .style('fill', '#FB495D')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)
            .style('font-size', 14);

        annotations.append("text")
            .attr("class", "Measles reported cases")
            .attr("y", (315))
            .attr('transform', 'translate(' + -300 + ',' + -550 + ') rotate(-25)')
            .text("Measles reported cases")
            .style('fill', '#0C2C84')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)        
            .style('font-size', 14);

            
        annotations.append("text")
            .attr("class", "Polio unvaccinated rate")
            .attr("y", (315))
            .attr('transform', 'translate(' + 350 + ',' + -610 + ') rotate(25)')
            .text("Polio unvaccinated rate")
            .style('fill', '#FEB24C')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)
            .style('font-size', 14);

        annotations.append("text")
            .attr("class", "Diphtheria unvaccinated rate")
            .attr("y", (315))
            .attr('transform', 'translate(' + 800 + ',' + -175 + ') rotate(75)')
            .text("Diphtheria unvaccinated rate")
            .style('fill', '#BEAED4')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)
            .style('font-size', 14);
                
        var statusColor = d3.scaleOrdinal()
            .domain(["Developed", "Developing"])
            .range(["#377EB8", "#E69F00"]);

        var countryInfo = annotations.append("text")
            .attr("x", 75)
            .attr("y", 200)
            .attr("text-anchor", "middle")
            .style("font-size", "16px")
            .style("font-weight", "bold")
            .style("fill", "#333")
            .text("Click a point to see its country");

        var colors = [
            "#FB495D",
            "#0C2C84",
            "#FEB24C",
            "#BEAED4"
        ];

        // draws the 4 colored segments for one data row
        function drawLines(d, animate) {
            star.selectAll(".line").remove();
            if (!d) return;

            colors.forEach(function(color, i) {
                var path = star.append("path")
                    .attr("class", "line")
                    .style("stroke", color)
                    .style("stroke-width", 4)
                    .style("fill", "none")
                    .style("pointer-events", "none") // so clicks pass through to the svg / points
                    .attr("d",
                        "M" + vector_sum_x(d, i) + "," + vector_sum_y(d, i) +
                        "L" + vector_sum_x(d, i + 1) + "," + vector_sum_y(d, i + 1)
                    );

                if (animate) {
                    var totalLength = path.node().getTotalLength();

                    path.attr("stroke-dasharray", totalLength + " " + totalLength)
                        .attr("stroke-dashoffset", totalLength)
                        .transition()
                        .duration(1000)
                        .attr("stroke-dashoffset", 0);
                }
            });
        }

        // refreshes the label, highlight and lines for the selected country
        function updateSelection(animate) {
            star.selectAll(".points")
                .attr("stroke-width", d => d.country === selectedCountry ? 2 : 0.3)
                .attr("r", d => d.country === selectedCountry ? 5 : 2);

            if (selectedCountry === null) {
                countryInfo.text("Click a point to see its country");
                drawLines(null);
                return;
            }

            var d = dataset.find(r => r.country === selectedCountry && r.year === currentYear);

            if (d) {
                countryInfo.text(`${d.country} (${d.year}) - ${d.status}`);
                drawLines(d, animate);
                star.selectAll(".points").filter(p => p.country === selectedCountry).raise();
                star.selectAll(".line").raise();
            } else {
                countryInfo.text(`${selectedCountry} has no data for ${currentYear}`);
                drawLines(null);
            }
        }

        // draws the points for the given year
        function update(year) {
            currentYear = year;
            yearLabel.text(year);
            slider.property("value", year);

            var yearData = dataset.filter(d => d.year === year);

            // key by country so the same country's point moves to its new position
            var points = star.selectAll(".points")
                .data(yearData, d => d.country);

            points.exit().remove();

            var entered = points.enter()
                .append("circle")
                .attr("cx", d => vector_sum_x(d, 4))
                .attr("cy", d => vector_sum_y(d, 4))
                .attr("r", 2)
                .attr("stroke", "black")
                .attr("stroke-width", 0.3)
                .attr("class", "points")
                .style("cursor", "pointer")
                .on("click", function(event, d) {
                    event.stopPropagation(); // don't trigger the deselect click on the svg
                    selectedCountry = d.country;
                    updateSelection(true);
                });
            
            enclosure.lower();

            // hover tooltip
            entered.append("title");

            points = entered.merge(points);

            points.select("title")
                .text(d => `${d.country} (${d.year}) - ${d.status}`);

            points
                .attr("fill", d => statusColor(d.status))
                .transition()
                .duration(500)
                .attr("cx", d => vector_sum_x(d, 4))
                .attr("cy", d => vector_sum_y(d, 4));

            points.sort(function(a, b) {
                return a.status === "Developed" ? 1 : -1;
            });

            updateSelection(false);
        }

        var legend = annotations.append("g")
            .attr("transform", "translate(350,-330)");
        
        var statuses = ["Developed", "Developing"];
        
        statuses.forEach(function(status, i) {
            legend.append("circle")
                .attr("cx", 0)
                .attr("cy", i * 25)
                .attr("r", 7)
                .attr("fill", statusColor(status));
        
            legend.append("text")
                .attr("x", 15)
                .attr("y", i * 25 + 5)
                .text(status)
                .style("font-size", "14px");
        });

        enclosure.lower()

        // click on empty space to deselect
        outerSvg.on("click", function() {
            selectedCountry = null;
            updateSelection(false);
        });

        // slider
        slider
            .attr("min", minYear)
            .attr("max", maxYear)
            .on("input", function() {
                update(+this.value);
            });

        update(currentYear);
    });
})();