//src https://github.com/matmut248/StarCoordinates/blob/master/README.md
(function() {
        
    var margin = {top: 20, right: 20, bottom: 100, left: 40}; // to memorize the margins

    // screen is 800 x 300
    // actual drawing leaves a margin around
    // width and height are the size of the actual drawing
    //
    var width = 1200 - margin.left - margin.right;
    var height = 800 - margin.top - margin.bottom;



    var svg = d3.select("#star_coord").append("svg")
        .attr("width", width + margin.left + margin.right)     // i.e., 800 again 
        .attr("height", height + margin.top + margin.bottom)   // i.e., 300 again
        .append("g")                                           // g is a group

    var star = svg.append("g")
        //.attr("transform", "translate(" + margin.left + "," + margin.top + ")");   
        .attr("transform", "translate(580, 350)");                                                 

    var annotations = svg.append("g")
        .attr("transform", "translate(500, 400)");

    d3.csv("data/Life Expectancy Data.csv").then(function(data) {

        var dataset = data.map(function(d) {
            return {
                country: d.Country,
                year: +d.Year,
                status: d.Status,

                // Original values
                x1: +d[" HIV/AIDS"],
                x2: +d["Measles "],

                // Convert immunization coverage to unvaccinated rate
                x3: 100 - (+d["Hepatitis B"]),
                x4: 100 - (+d["Polio"]),
                x5: 100 - (+d["Diphtheria "])
            };
        }).filter(d =>
            [d.x1, d.x2, d.x3, d.x4, d.x5].every(Number.isFinite)
        );
        
        function vector_sum_x(d, sum) {
            let x1 = x1Scale(d.x1) * Math.sin(0*Math.PI/5);

            let x2 = x2Scale(d.x2) * Math.sin(2*Math.PI/5);

            let x3 = x3Scale(d.x3) * Math.sin(4*Math.PI/5);

            let x4 = x4Scale(d.x4) * Math.sin(6*Math.PI/5);

            let x5 = x5Scale(d.x5) * Math.sin(8*Math.PI/5);

            switch(sum) {
            case 0 :
                return (0);
            case 1:
                return (x1);
            case 2:
                return (x1 + x2);
            case 3:
                return (x1 + x2 + x3);
            case 4:
                return (x1 + x2 + x3 + x4);
            case 5:
                return (x1 + x2 + x3 + x4 + x5);
            }
            return (x1+x2+x3+x4+x5);
        }

        function vector_sum_y(d, sum) {
            let x1 = x1Scale(d.x1) * Math.cos(0*Math.PI/5);

            let x2 = x2Scale(d.x2) * Math.cos(2*Math.PI/5);

            let x3 = x3Scale(d.x3) * Math.cos(4*Math.PI/5);

            let x4 = x4Scale(d.x4) * Math.cos(6*Math.PI/5);

            let x5 = x5Scale(d.x5) * Math.cos(8*Math.PI/5);

            switch(sum) {
                case 0:
                    return (0);
                case 1:
                    return -(x1);
                case 2:
                    return -(x1 + x2);
                case 3:
                    return -(x1 + x2 + x3);
                case 4:
                    return -(x1 + x2 + x3 + x4);
                case 5:
                    return -(x1 + x2 + x3 + x4 + x5);
                }
            
            // Moltiplichiamo per -1 perché l'asse delle ascisse di SVG va dall'alto verso il basso
            return -(x1+x2+x3+x4+x5);
        }

        var x1Scale = d3.scaleLinear()
            .domain([0, d3.max(dataset, d => d.x1)])
            .range([0, 200]);

        var x2Scale = d3.scaleLinear()
            .domain([0, d3.max(dataset, d => d.x2)])
            .range([0, 200]);

        var x3Scale = d3.scaleLinear()
            .domain([0, 100])
            .range([0, 200]);

        var x4Scale = d3.scaleLinear()
            .domain([0, 100])
            .range([0, 200]);

        var x5Scale = d3.scaleLinear()
            .domain([0, 100])
            .range([0, 200]);

        let axis1Generator = d3.axisTop(x1Scale);
        let axis2Generator = d3.axisTop(x2Scale);
        let axis3Generator = d3.axisTop(x3Scale);
        let axis4Generator = d3.axisTop(x4Scale);
        let axis5Generator = d3.axisTop(x5Scale);

        var axis1 = star.append("g")
                    .attr("class", "axis 1")
                    .attr("transform", "rotate(-90)")
                    .call(axis1Generator);

        var axis2 =  star.append("g")
                    .attr("class", "axis 2")
                    .attr("transform", "rotate(-18)")
                    .call(axis2Generator);

        var axis3 =  star.append("g")
                    .attr("class", "axis 3")
                    .attr("transform", "rotate(54)")
                    .call(axis3Generator);

        var axis4 =  star.append("g")
                    .attr("class", "axis 4")
                    .attr("transform", "rotate(126)")
                    .call(axis4Generator);

        var axis5 =  star.append("g")
                    .attr("class", "axis 5")
                    .attr("transform", "rotate(198)")    
                    .call(axis5Generator);

        annotations.append("text")
            .attr("class", "HIV/AIDS deaths")
            .attr("y", (315))
            .attr("transform", "rotate(0)")
            .attr('transform', 'translate(' + -10 + ',' + -620 + ')')
            .text("HIV/AIDS deaths")
            .style('fill', '#FB495D')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)
            .style('font-size', 10);

        annotations.append("text")
            .attr("class", "Measles reported cases")
            .attr("y", (315))
            .attr("transform", "rotate(0)")
            .attr('transform', 'translate(' + 290 + ',' + -410 + ')')
            .text("Measles reported cases")
            .style('fill', '#0C2C84')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)        
            .style('font-size', 10);

        annotations.append("text")
            .attr("class", "Hepatitis B immunization coverage")
            .attr("y", (315))
            .attr("transform", "rotate(0)")
            .attr('transform', 'translate(' + 180 + ',' + -65 + ')')
            .text("Hepatitis B immunization coverage")
            .style('fill', '#7FC97F')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)
            .style('font-size', 10);
            
        annotations.append("text")
            .attr("class", "Polio immunization coverage")
            .attr("y", (315))
            .attr("transform", "rotate(0)")
            .attr('transform', 'translate(' + -195 + ',' + -65 + ')')
            .text("Polio immunization coverage")
            .style('fill', '#FEB24C')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)
            .style('font-size', 10);

        annotations.append("text")
            .attr("class", "Diphtheria immunization coverage")
            .attr("y", (315))
            .attr("transform", "rotate(0)")
            .attr('transform', 'translate(' + -295 + ',' + -410 + ')')
            .text("Diphtheria immunization coverage")
            .style('fill', '#BEAED4')
            .style('stroke', 'black')
            .style('stroke-width', 0.1)
            .style('font-size', 10);
                
        var statusColor = d3.scaleOrdinal()
            .domain(["Developed", "Developing"])
            .range(["#377EB8", "#E69F00"]);

        var points = star.selectAll(".points").data(dataset)
            .enter()
            .append("circle")
            .attr("cx", function(d) {return vector_sum_x(d); })
            .attr("cy", function(d) { return vector_sum_y(d); })
            .attr("r", 2)
            .attr("fill", d => statusColor(d.status))
            // .attr("stroke-width", "2")
            // .attr("stroke", "black")
            .attr("class", "points")
            .on("click", function(event, d) {
                console.log(d);
                star.selectAll(".line").remove();
                var colors = ["#FB495D", "#0C2C84", "#7FC97F", "#FEB24C", "#BEAED4"];
                colors.forEach( function(color, i)
                {
                    var path = star
                    .append("path")
                    .attr("class", "line")
                    .style("stroke", color)
                    .style("stroke-width", 4)
                    .style("fill", "none")
                    .attr("d", "M" + (vector_sum_x(d, i)).toString() + "," + (vector_sum_y(d, i)).toString() +
                        "L" + (vector_sum_x(d, i+1)).toString() + "," + (vector_sum_y(d,i+1)).toString());
                    
                    var totalLength = path.node().getTotalLength();
                    
                    path
                        .attr("stroke-dasharray", totalLength + " " + totalLength)
                        .attr("stroke-dashoffset", totalLength)
                        .transition()
                        .duration(1000)
                        //.ease("linear")
                        .attr("stroke-dashoffset", 0);
                });
            });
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
    });
})();