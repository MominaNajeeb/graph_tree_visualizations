const categoryColors = {
  "Analytics": "#E6A36A",
  "Animate": "#D98C8C",
  "Data": "#F2C94C",
  "Visualization": "#E89A74"
};

const tooltip = d3.select("#tooltip");

d3.json("flare.json").then(function(data) {
  drawTreemap(data);
  drawTopDownTree(data);
});

function getCategoryColor(d) {
  let parent = d;

  while (parent.depth > 1) {
    parent = parent.parent;
  }

  return categoryColors[parent.data.name] || "#F6D6C8";
}

function showTooltip(event, d) {
  tooltip
    .style("opacity", 1)
    .html(`
      <strong>${d.data.name}</strong><br>
      Value: ${d.value ? d.value : "Parent node"}<br>
      Depth level: ${d.depth}
    `)
    .style("left", event.pageX + 15 + "px")
    .style("top", event.pageY - 20 + "px");
}

function moveTooltip(event) {
  tooltip
    .style("left", event.pageX + 15 + "px")
    .style("top", event.pageY - 20 + "px");
}

function hideTooltip() {
  tooltip.style("opacity", 0);
}

function drawTreemap(data) {
  const width = 1300;
  const height = 720;

  const svg = d3.select("#treemap")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const root = d3.hierarchy(data)
    .sum(d => d.value);

  d3.treemap()
    .size([width, height])
    .padding(5)(root);

  svg.selectAll("rect")
    .data(root.leaves())
    .enter()
    .append("rect")
    .attr("x", d => d.x0)
    .attr("y", d => d.y0)
    .attr("width", d => d.x1 - d.x0)
    .attr("height", d => d.y1 - d.y0)
    .attr("fill", d => getCategoryColor(d))
    .attr("stroke", "white")
    .attr("stroke-width", 3)
    .style("cursor", "pointer")
    .on("mouseover", showTooltip)
    .on("mousemove", moveTooltip)
    .on("mouseout", hideTooltip)
    .on("click", function(event, d) {
      alert("You clicked: " + d.data.name + "\nValue: " + d.value);
    });

  svg.selectAll("text")
    .data(root.leaves())
    .enter()
    .append("text")
    .attr("x", d => d.x0 + 8)
    .attr("y", d => d.y0 + 22)
    .text(d => {
      const boxWidth = d.x1 - d.x0;
      const boxHeight = d.y1 - d.y0;
      return boxWidth > 100 && boxHeight > 35 ? d.data.name : "";
    })
    .attr("font-size", "15px")
    .attr("font-weight", "600")
    .attr("fill", "#3E2723")
    .style("pointer-events", "none");
}

function drawTopDownTree(data) {
  const width = 1300;
  const height = 720;

  const svg = d3.select("#tree")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const root = d3.hierarchy(data);

  const treeLayout = d3.tree()
    .size([width - 220, height - 180]);

  treeLayout(root);

  const g = svg.append("g")
    .attr("transform", "translate(110,70)");

  g.selectAll(".link")
    .data(root.links())
    .enter()
    .append("path")
    .attr("d", d3.linkVertical()
      .x(d => d.x)
      .y(d => d.y))
    .attr("fill", "none")
    .attr("stroke", "#C98B73")
    .attr("stroke-width", 2.5)
    .attr("opacity", 0.85);

  const node = g.selectAll(".node")
    .data(root.descendants())
    .enter()
    .append("g")
    .attr("transform", d => `translate(${d.x},${d.y})`)
    .style("cursor", "pointer")
    .on("mouseover", showTooltip)
    .on("mousemove", moveTooltip)
    .on("mouseout", hideTooltip)
    .on("click", function(event, d) {
      alert("You clicked node: " + d.data.name);
    });

  node.append("circle")
    .attr("r", d => d.depth === 0 ? 12 : d.children ? 9 : 7)
    .attr("fill", d => getCategoryColor(d))
    .attr("stroke", "#5D4037")
    .attr("stroke-width", 2);

  node.append("text")
    .attr("dy", d => d.children ? -16 : 20)
    .attr("text-anchor", "middle")
    .text(d => d.data.name)
    .attr("font-size", d => d.depth === 0 ? "17px" : "13px")
    .attr("font-weight", d => d.depth <= 1 ? "700" : "500")
    .attr("fill", "#4E342E")
    .style("pointer-events", "none");
}