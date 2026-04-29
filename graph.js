const graphTooltip = d3.select("#tooltip");

console.log("graph.js loaded");

d3.csv("book1.csv").then(function(data) {
  console.log("CSV loaded:", data);

  data = data.slice(0, 60);

  const nodesMap = new Map();

  data.forEach(d => {
    nodesMap.set(d.Source, { id: d.Source });
    nodesMap.set(d.Target, { id: d.Target });
  });

  const nodes = Array.from(nodesMap.values());

  const links = data.map(d => ({
    source: d.Source,
    target: d.Target,
    weight: +d.weight
  }));

  drawForceGraph(
    nodes.map(d => ({ ...d })),
    links.map(d => ({ ...d }))
  );

  drawCircularGraph(
    nodes.map(d => ({ ...d })),
    links.map(d => ({ ...d }))
  );

}).catch(function(error) {
  console.error("CSV loading error:", error);
});

function showGraphTooltip(event, text) {
  graphTooltip
    .style("opacity", 1)
    .html(text)
    .style("left", event.pageX + 15 + "px")
    .style("top", event.pageY - 20 + "px");
}

function hideGraphTooltip() {
  graphTooltip.style("opacity", 0);
}

// ---------- Layout 3: Force-Directed Graph ----------
function drawForceGraph(nodes, links) {
  const width = 1200;
  const height = 700;
  const padding = 90;

  const svg = d3.select("#forceGraph")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const simulation = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id).distance(80))
    .force("charge", d3.forceManyBody().strength(-120))
    .force("collision", d3.forceCollide().radius(35))
    .force("center", d3.forceCenter(width / 2, height / 2));

  const link = svg.selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("stroke", "#C98B73")
    .attr("stroke-width", d => Math.max(1, Math.sqrt(d.weight)))
    .attr("opacity", 0.55);

  const node = svg.selectAll("circle")
    .data(nodes)
    .enter()
    .append("circle")
    .attr("r", 8)
    .attr("fill", "#E6A36A")
    .attr("stroke", "#5D4037")
    .attr("stroke-width", 2)
    .style("cursor", "pointer")
    .on("mouseover", (event, d) => showGraphTooltip(event, `<strong>${d.id}</strong>`))
    .on("mouseout", hideGraphTooltip)
    .on("click", (event, d) => alert("You clicked: " + d.id))
    .call(drag(simulation, width, height, padding));

  const label = svg.selectAll("text")
    .data(nodes)
    .enter()
    .append("text")
    .text(d => d.id)
    .attr("font-size", "10px")
    .attr("font-weight", "500")
    .attr("fill", "#4E342E")
    .style("pointer-events", "none");

  simulation.on("tick", () => {

    nodes.forEach(d => {
      d.x = Math.max(padding, Math.min(width - padding, d.x));
      d.y = Math.max(padding, Math.min(height - padding, d.y));
    });

    link
      .attr("x1", d => d.source.x)
      .attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x)
      .attr("y2", d => d.target.y);

    node
      .attr("cx", d => d.x)
      .attr("cy", d => d.y);

    label
      .attr("x", d => d.x + 12)
      .attr("y", d => d.y + 4);
  });
}

// ---------- Layout 4: Circular Graph ----------
function drawCircularGraph(nodes, links) {
  const width = 1200;
  const height = 700;
  const radius = 250;

  const svg = d3.select("#circularGraph")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const centerX = width / 2;
  const centerY = height / 2;

  nodes.forEach((d, i) => {
    const angle = (2 * Math.PI * i) / nodes.length;
    d.x = centerX + radius * Math.cos(angle);
    d.y = centerY + radius * Math.sin(angle);
  });

  const nodeById = new Map(nodes.map(d => [d.id, d]));

  svg.selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("x1", d => nodeById.get(d.source).x)
    .attr("y1", d => nodeById.get(d.source).y)
    .attr("x2", d => nodeById.get(d.target).x)
    .attr("y2", d => nodeById.get(d.target).y)
    .attr("stroke", "#D98C8C")
    .attr("stroke-width", d => Math.max(1, Math.sqrt(d.weight)))
    .attr("opacity", 0.35);

  svg.selectAll("circle")
    .data(nodes)
    .enter()
    .append("circle")
    .attr("cx", d => d.x)
    .attr("cy", d => d.y)
    .attr("r", 8)
    .attr("fill", "#F2C94C")
    .attr("stroke", "#5D4037")
    .attr("stroke-width", 2)
    .style("cursor", "pointer")
    .on("mouseover", (event, d) => showGraphTooltip(event, `<strong>${d.id}</strong>`))
    .on("mouseout", hideGraphTooltip)
    .on("click", (event, d) => alert("You clicked: " + d.id));

  svg.selectAll("text")
    .data(nodes)
    .enter()
    .append("text")
    .attr("x", d => d.x + 10)
    .attr("y", d => d.y + 4)
    .text(d => d.id)
    .attr("font-size", "10px")
    .attr("font-weight", "500")
    .attr("fill", "#4E342E");
}

// Drag function
function drag(simulation, width, height, padding) {
  return d3.drag()
    .on("start", function(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = Math.max(padding, Math.min(width - padding, d.x));
      d.fy = Math.max(padding, Math.min(height - padding, d.y));
    })
    .on("drag", function(event, d) {
      d.fx = Math.max(padding, Math.min(width - padding, event.x));
      d.fy = Math.max(padding, Math.min(height - padding, event.y));
    })
    .on("end", function(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    });
}