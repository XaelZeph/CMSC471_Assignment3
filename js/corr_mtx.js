(function() {
    const margin = {top: 80, right: 45, bottom: 60, left: 45};

    // in order to accomodate the long race checkbox list, we made the overall width to 1000, 
    // BUT svg width (width) is still 800
    const totalWidth = 1000;

    const width = 800;
    const height = 600;

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // source: https://observablehq.com/@observablehq/plot-correlation-heatmap

    async function init() {
        const initial_data = await d3.csv('data/Life Expectancy Data.csv');
        // console.log(initial_data);
        const data = formatData(initial_data);
        // console.log(data);

        const fields = [
            "life_expectancy",
            "child_deaths",
            "hiv_aids",
            "measles",
            "hepatitis_b",
            "polio",
            "diphtheria"
        ];

        const labels = {
            life_expectancy: "Life expectancy",
            child_deaths: "Child deaths",
            hiv_aids: "HIV/AIDS deaths",
            measles: "Measles reported cases",
            hepatitis_b: "Hepatitis B immunization\ncoverage",
            polio: "Polio immunization\ncoverage",
            diphtheria: "Diphtheria immunization\ncoverage"
        };

        // https://en.wikipedia.org/wiki/Correlation#Sample_correlation_coefficient
        function corr(x, y) {
            const pairs = x.map((v, i) => [v, y[i]])
            .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));

            const x_ = d3.mean(pairs, d => d[0]);
            const y_ = d3.mean(pairs, d => d[1]);

            const XY = d3.sum(pairs, ([a, b]) => (a - x_) * (b - y_));
            const XX = d3.sum(pairs, ([a]) => (a - x_) ** 2);
            const YY = d3.sum(pairs, ([, b]) => (b - y_) ** 2);

            return XY / Math.sqrt(XX * YY);
        }

        const correlations = d3.cross(fields, fields).map(([a, b]) => ({
            a,
            b,
            correlation: corr(
                data.map(d => d[a]),
                data.map(d => d[b])
            )
        }));

        const chart = Plot.plot({
            width: width,
            height: height,
            marginLeft: 140,
            marginBottom: 140,

            x: {
                domain: fields,
                tickRotate: -45,
                tickFormat: d => labels[d]
            },

            y: {
                domain: fields,
                tickFormat: d => labels[d]
            },

            label: null,
            color: {
                scheme: "rdylbu",
                pivot: 0,
                // legend: true,
                label: "Correlation"
            },
            marks: [
            Plot.cell(correlations, { x: "a", y: "b", fill: "correlation" }),
        
            Plot.text(correlations, {
                x: "a",
                y: "b",
                text: (d) => d.correlation.toFixed(2),
                fill: (d) => (Math.abs(d.correlation) > 0.6 ? "white" : "black")
            })
            ]
        });
        // title
        const title = document.createElement("h1");
        title.textContent = "Correlation Between Life Expectancy and Health Indicators";
        title.style.cssText = "font-size:26px; margin:0 0 0px 0;";

        // legend directly under the title
        const legend = chart.legend("color", {
            label: "Correlation",
            width: 260
        });

        legend.style.marginLeft = "150px";
        legend.style.marginTop = "0px";
        legend.style.marginBottom = "0px";   // pushes it to the right edge

        chart.style.marginTop = "0px";
        chart.style.marginBottom = "0px";
        
        const vis = document.querySelector("#corr_mtx");
        vis.append(title, legend, chart);
    }

    function formatData(data) {
        return data.map(d => ({
            life_expectancy: +d["Life expectancy"],
            child_deaths: +d["infant deaths"],
            hiv_aids: +d[" HIV/AIDS"],
            measles: +d["Measles "],
            hepatitis_b: +d["Hepatitis B"],
            polio: +d["Polio"],
            diphtheria: +d["Diphtheria "]
        }));
    }

    init();

})();