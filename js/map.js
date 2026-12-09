(function () {
    const margin = {top: 20, right: 45, bottom: 20, left: 45};

    const width = 1200;
    const height = width / 2 + margin.top + margin.bottom;

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;


    rename = new Map([
    ["Antigua and Barbuda", "Antigua and Barb."],
    ["Bolivia (Plurinational State of)", "Bolivia"],
    ["United Kingdom of Great Britain and Northern Ireland", "United Kingdom"],
    ["Bosnia and Herzegovina", "Bosnia and Herz."],
    ["Brunei Darussalam", "Brunei"],
    ["Central African Republic", "Central African Rep."],
    ["Cook Islands", "Cook Is."],
    ["Democratic People's Republic of Korea", "North Korea"],
    ["Democratic Republic of the Congo", "Dem. Rep. Congo"],
    ["Dominican Republic", "Dominican Rep."],
    ["Equatorial Guinea", "Eq. Guinea"],
    ["Iran (Islamic Republic of)", "Iran"],
    ["Lao People's Democratic Republic", "Laos"],
    ["Marshall Islands", "Marshall Is."],
    ["Micronesia (Federated States of)", "Micronesia"],
    ["Republic of Korea", "South Korea"],
    ["Republic of Moldova", "Moldova"],
    ["Russian Federation", "Russia"],
    ["Saint Kitts and Nevis", "St. Kitts and Nevis"],
    ["Saint Vincent and the Grenadines", "St. Vin. and Gren."],
    ["Sao Tome and Principe", "São Tomé and Principe"],
    ["Solomon Islands", "Solomon Is."],
    ["South Sudan", "S. Sudan"],
    ["Swaziland", "eSwatini"],
    ["Syrian Arab Republic", "Syria"],
    ["The former Yugoslav republic of Macedonia", "Macedonia"],
    // ["Tuvalu", ?],
    ["United Republic of Tanzania", "Tanzania"],
    ["Venezuela (Bolivarian Republic of)", "Venezuela"],
    ["Viet Nam", "Vietnam"]
    ])

    const lifeExpectancyData = new Map();
    const developingData = new Map();

    // Create the SVG container.
    const svg = d3.select('#map')
        .append("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [0, 0, width, height])
        .attr("style", "max-width: 100%; height: auto;")

    window.addEventListener("load", init);

    async function init() {
        // LOAD DATA 
        data = (await d3.csv('data/Life Expectancy Data.csv')).map(d => ({cn: rename.get(d.Country) || d.Country, lifeExpectancy: d['Life expectancy'] === '' ? NaN : + d['Life expectancy']}))
        devData = (await d3.csv('data/Life Expectancy Data.csv')).map(d => ({cn: rename.get(d.Country) || d.Country, status: d['Status'] === 'Developing' ? 0 : 1}))

        // console.log("dataloaded:", data)

        const uniqueCountries = [...new Set(data.map(d => d.cn))];

        // console.log(uniqueCountries)

        uniqueCountries.forEach(n => {
            // filter by country name
            const countryRow = data.filter(d => d.cn === n);
            const devcRow = devData.filter(d => d.cn === n);
            
            numbersOnly = countryRow.filter(item => !Number.isNaN(item))
        
            // calc average life expectancy of those years of a particular country
            const average = d3.mean(numbersOnly, d => d.lifeExpectancy);

            // calc if averaging developing and indevelopment
            const devAvg = d3.mean(devcRow, d=>d.status)
            
            lifeExpectancyData.set(n, average)

            developingData.set(n, devAvg)

            console.log(n, devAvg)

            // console.log(n, numbersOnly)

        })

        // console.log("averaged data by year: ", lifeExpectancyData)
        // console.log("names loaded:", lifeExpectancyData.name);
        // console.log("life loaded:", lifeExpectancyData.lifeExpectancy);

        const world = await d3.json('data/countries-50m.json');
        countries = topojson.feature(world, world.objects.countries)

        countrymesh = topojson.mesh(world, world.objects.countries, (a, b) => a !== b)

        updateVis()
        setupSelector()
    }


    function updateVis() {

        drawEarth(lifeExpectancyData, d3.interpolateYlGnBu, 200)

    }



    // got from lab4
    function setupSelector(){
        // Handles UI changes (sliders, dropdowns)
        // Anytime the user tweaks something, this function reacts.
        // May need to call updateAxes() and updateVis() here when needed!

        movementPercentage = 0

        let slider = d3
            .sliderHorizontal()
            .min(0) // setup the range
            .max(.5) // setup the range
            .step(.001)
            .width(innerWidth)  // Widen the slider if needed
            .displayValue(false)
            .tickValues([])
            .default(0) // sets default value

            // this is what adds the dynamic transformations to APPLY to graph (otherwise slider moves, but doesn't affect anything)
            .on('onchange', (val) => {
                console.log(val)

                movementPercentage = +val // Update the %

                offset = width / 2 * movementPercentage
                
                svg.selectAll(".countries-left").attr("transform", `translate(${0- offset}, 0)`)
                svg.selectAll(".countries-right").attr("transform", `translate(${0 + offset} ,0)`)
                svg.selectAll(".countries-undefined").attr('opacity', `${1 - movementPercentage * 4}`)
            });

        d3.select('#slider')
            .append('svg')
            .attr('width', width)  // Adjust width if needed
            .attr('height', 50)
            .append('g')
            .attr('transform', 'translate(30,30)')
            .call(slider);
    }


    function drawEarth(valuemap, colortype, tick) {
        const sideOffset = width/4
        // Fit the projection.
        const projection = d3.geoEqualEarth().fitExtent([[sideOffset, margin.top], [width - sideOffset, margin.top + innerHeight]], {type: "Sphere"});
        const path = d3.geoPath(projection);

        // Index the values and create the color scale.
        const color = d3.scaleSequential(d3.extent(valuemap.values()), colortype);

        // Add a white sphere with a black border.
        svg.append("path")
            .datum({type: "Sphere"})
            .attr("class", `countries-left`)
            .attr("fill", "white")
            .attr("stroke", "currentColor")
            .attr("d", path);

        svg.append("path")
            .datum({type: "Sphere"})
            .attr("class", `countries-right`)
            .attr("fill", "white")
            .attr("stroke", "currentColor")
            .attr("d", path);

        // Add a path for each country and color it according te this data.
        // if developed (===1), move it left, if developing (===0), move to the right
        // countries.features.forEach(d => {
        //     console.log(developingData.get(d.properties.name))
        // })
        svg.append("g")
            .selectAll("path")
            .data(countries.features)
            .join("path")
                .attr("fill", d => (developingData.get(d.properties.name)=== undefined ? 'white' :color(valuemap.get(d.properties.name))))
                .attr("stroke", d => (developingData.get(d.properties.name)=== undefined ? 'black' : "none"))
                .attr("d", path)
                .attr("class", d=> (developingData.get(d.properties.name)=== undefined ? "countries-undefined": (developingData.get(d.properties.name)===1 ? "countries-left":"countries-right")))
            .append("title")
                .text(d => `${d.properties.name}\n${valuemap.get(d.properties.name)}`);

        // Add a white mesh.
        svg.append("path")
            .datum(countrymesh)
            .attr("class", `countries-left`)
            .attr("fill", "none")
            .attr("stroke", "white")
            .attr("d", path);
        
        // we're splitting it in half, so we need a white mesh that goes to the right
        svg.append("path")
            .datum(countrymesh)
            .attr("class", `countries-right`)
            .attr("fill", "none")
            .attr("stroke", "white")
            .attr("d", path);

        // draw legend
        drawLegend(color, tick)
    }

    function drawLegend(colorScale, tick) {
        // legend
        barHeight = 10
        axisBottom = g => g
        .attr("class", `x-axis`)
        .attr("transform", `translate(0,${margin.top/2 + 15})`)
        .call(d3.axisBottom(axisScale)
            .ticks(width / tick)
            .tickSize(-barHeight))

        axisScale = d3.scaleLinear()
            .domain(colorScale.domain())
            .range([margin.left, width/2 - margin.right])

        const defs = svg.append("defs");

        const linearGradient = defs.append("linearGradient")
            .attr("id", `linear-gradient`);

        linearGradient.selectAll("stop")
        .data(colorScale.ticks().map((t, i, n) => ({ offset: `${100*i/n.length}%`, color: colorScale(t) })))
        .enter().append("stop")
        .attr("offset", d => d.offset)
        .attr("stop-color", d => d.color);

        svg.append('g')
        .attr("transform", `translate(0,${margin.top/2 + 5})`)
        .append("rect")
        .attr('transform', `translate(${margin.left}, 0)`)
        .attr("width", width/2 - margin.right - margin.left)
        .attr("height", barHeight)
        .style("fill", `url(#linear-gradient)`);

        svg.append("text")
            .attr("x", width / 12)
            .attr("y", margin.top / 2)
            .attr("text-anchor", "middle")
            .attr("font-size", "14px")
            .attr("font-weight", "bold")
            .text("Life Expectancy");
        svg.append('g')
        .call(axisBottom);
    }

})();