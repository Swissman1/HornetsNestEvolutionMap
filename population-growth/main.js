document.addEventListener("DOMContentLoaded", () => {
  const years = Object.keys(popData).map(Number).sort((a, b) => a - b);
  const townYears = typeof townData !== "undefined"
    ? Object.keys(townData).map(Number).sort((a, b) => a - b)
    : [];

  const TOWNS = [
    { name: "Cornelius", color: "#8c564b" ,hidden: true},
    { name: "Davidson", color: "#6a5acd" },
    { name: "Huntersville", color: "#1f77b4" },
    { name: "Matthews", color: "#d97706" },
    { name: "Mint Hill", color: "#7f7f7f" },
    { name: "Pineville", color: "#008080" }
  ];

  const citySeries = years.map(y => ({ x: y, y: popData[y].City }));
  const countySeries = years.map(y => ({ x: y, y: popData[y].County }));

  const MILESTONES = [
    { year: 1803, label: "Gold rush begins (1803)", color: "#5f6109" },
    { year: 1842, label: "Union County split", color: "#7a6a58" },
    { year: 1856, label: "Railroad arrives", color: "#4a3f35" },
    {
      start: 1885,
      end: 1920,
      label: "Cotton Mill Boom",
      color: "#3b3b3f",
      bgColor: "rgba(59, 63, 170, 0.08)"
    },
    {
      start: 1923,
      end: 1963,
      label: "Dairy Era",
      color: "#0f5f05",
      bgColor: "rgba(15, 95, 5, 0.07)"
    }
  ];

  // Build reusable chartjs-plugin-annotation config (supports both point lines and period boxes)
  const ANNOTATION_CONFIG = {
    clip: false,
    annotations: Object.fromEntries(
      MILESTONES.map((ev, idx) => {
        const isPeriod = ev.start != null && ev.end != null;
        const key = isPeriod ? `period_${ev.start}_${ev.end}` : `milestone_${ev.year}`;

        if (isPeriod) {
          return [
            key,
            {
              type: "box",
              xMin: ev.start,
              xMax: ev.end,
              backgroundColor: ev.bgColor || "rgba(211, 200, 180, 0.18)",
              borderColor: ev.color || "rgba(74, 63, 53, 0.35)",
              borderWidth: 1,
              borderDash: [3, 3],
              drawTime: "beforeDatasetsDraw",
              label: {
                display: true,
                content: ev.label,
                position: { x: "center", y: "start" },
                yAdjust: 6 + (idx % 2) * 24,
                backgroundColor: "rgba(244, 241, 235, 0.92)",
                color: ev.color || "#4a3f35",
                borderColor: "#d3c8b4",
                borderWidth: 1,
                borderRadius: 3,
                padding: { x: 6, y: 3 },
                font: {
                  family: "'Lato', sans-serif",
                  size: 11,
                  weight: "600"
                }
              }
            }
          ];
        }

        return [
          key,
          {
            type: "line",
            scaleID: "x",
            value: ev.year,
            borderColor: ev.color || "rgba(74, 63, 53, 0.65)",
            borderWidth: 1.5,
            borderDash: [4, 4],
            label: {
              display: true,
              content: ev.label,
              position: "start",
              yAdjust: (idx % 2) * 24,
              backgroundColor: "rgba(244, 241, 235, 0.92)",
              color: ev.color || "#4a3f35",
              borderColor: "#d3c8b4",
              borderWidth: 1,
              borderRadius: 3,
              padding: { x: 5, y: 3 },
              font: {
                family: "'Lato', sans-serif",
                size: 11,
                weight: "600"
              }
            }
          }
        ];
      })
    )
  };

  // Helper: town population series
  function buildTownSeries(townName) {
    return townYears.map(y => {
      const val = townData[y][townName];
      return { x: y, y: typeof val === "number" ? val : null };
    });
  }

  // 1. Total Population Chart
  const popCanvas = document.getElementById("basePopulationChart");
  if (!popCanvas) {
    console.error("Could not find #basePopulationChart Canvas");
  } else {
    const townPopDatasets = TOWNS.map(t => ({
      label: t.name,
      data: buildTownSeries(t.name),
      borderColor: t.color,
      backgroundColor: t.color,
      yAxisID: "yLocal",
      borderWidth: 1.75,
      tension: 0.30,
      spanGaps: false,
      pointRadius: 2.5,
      hidden: true
    }));

    const popChart = new Chart(popCanvas.getContext("2d"), {
      type: "line",
      data: {
        datasets: [
          {
            label: "Charlotte",
            data: citySeries,
            borderColor: "#b4320a",
            backgroundColor: "#b4320a",
            yAxisID: "yLocal",
            tension: 0.30,
            spanGaps: true,
            pointRadius: 3.5
          },
          {
            label: "Mecklenburg County",
            data: countySeries,
            borderColor: "#0f5f05",
            backgroundColor: "#0f5f05",
            yAxisID: "yLocal",
            tension: 0.30,
            pointRadius: 3.5
          },
          ...townPopDatasets
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: [touchClearPlugin,{
          annotation: ANNOTATION_CONFIG,
          tooltip: {
            callbacks: {
              title: items => `Year: ${items[0].parsed.x}`,
              label: ctx => {
                const val = ctx.parsed.y;
                return val == null
                  ? `${ctx.dataset.label}: No data`
                  : `${ctx.dataset.label}: ${val.toLocaleString()}`;
              }
            }
          }
        }],
        scales: {
          x: {
            type: "linear",
            min: 1790,
            max: 2025,
            ticks: {
              stepSize: 20,
              callback: val => val.toString()
            },
            title: {
              display: true,
              text: "Year"
            }
          },
          yLocal: {
            type: "linear",
            position: "right",
            beginAtZero: true,
            title: {
              display: true,
              text: "Population"
            },
            ticks: {
              callback: val => val.toLocaleString()
            }
          }
        }
      }
    });

    const logToggle = document.getElementById("logScaleToggle");
    if (logToggle) {
      logToggle.addEventListener("change", e => {
        const scaleType = e.target.checked ? "logarithmic" : "linear";
        popChart.options.scales.yLocal.type = scaleType;
        popChart.update();
      });
    }
  }

  // Signed-log transform so negative dips plot below 0 on a log-spaced axis
  const SYMLOG_SCALE = 10;
  function toSymlog(val) {
    return Math.sign(val) * Math.log10(1 + Math.abs(val) / SYMLOG_SCALE);
  }

  const SYMLOG_TICKS = [-1000, -100, 0, 100, 1000, 10000, 100000];

  function buildGrowthSeries(field, asPercent = false, sourceObj = popData, sourceYears = years) {
    const validPoints = sourceYears
      .filter(y => typeof sourceObj[y][field] === "number" && sourceObj[y][field] > 0)
      .map(y => ({ year: y, val: sourceObj[y][field] }));

    const series = [];
    for (let i = 1; i < validPoints.length; i++) {
      const prev = validPoints[i - 1];
      const curr = validPoints[i];
      const span = curr.year - prev.year;

      if (asPercent) {
        const cagr = (Math.pow(curr.val / prev.val, 1 / span) - 1) * 100;
        series.push({
          x: curr.year,
          y: Number(cagr.toFixed(2)),
          fromYear: prev.year,
          span
        });
      } else {
        const peoplePerYear = Math.round((curr.val - prev.val) / span);
        series.push({
          x: curr.year,
          y: toSymlog(peoplePerYear),
          rawRate: peoplePerYear,
          fromYear: prev.year,
          span
        });
      }
    }
    return series;
  }

  // 2. Growth Rate Chart (Signed-Log People / yr primary, toggleable to %)
  const relGrowthCanvas = document.getElementById("growthPopulationChart");
  if (relGrowthCanvas) {
    let showAsPercent = false;

    const townGrowthDatasets = TOWNS.map(t => ({
      label: `${t.name} (People / yr)`,
      data: buildGrowthSeries(t.name, false, townData, townYears),
      borderColor: t.color,
      backgroundColor: t.color,
      borderWidth: 1.75,
      tension: 0.30,
      spanGaps: false,
      pointRadius: 2.5,
      hidden: true
    }));

    const growthChart = new Chart(relGrowthCanvas.getContext("2d"), {
      type: "line",
      data: {
        datasets: [
          {
            label: "Charlotte (People / yr)",
            data: buildGrowthSeries("City", false),
            borderColor: "#b4320a",
            backgroundColor: "#b4320a",
            tension: 0.30,
            spanGaps: true,
            pointRadius: 3.5
          },
          {
            label: "Mecklenburg County (People / yr)",
            data: buildGrowthSeries("County", false),
            borderColor: "#0f5f05",
            backgroundColor: "#0f5f05",
            tension: 0.30,
            spanGaps: true,
            pointRadius: 3.5
          },
          ...townGrowthDatasets
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: [touchClearPlugin,{
          annotation: ANNOTATION_CONFIG,
          tooltip: {
            callbacks: {
              title: items => {
                const pt = items[0].raw;
                return `${pt.fromYear}–${pt.x} (${pt.span}-yr span)`;
              },
              label: ctx => {
                const pt = ctx.raw;
                if (showAsPercent) {
                  const val = ctx.parsed.y;
                  if (val == null) return `${ctx.dataset.label}: No data`;
                  const sign = val > 0 ? "+" : "";
                  return `${ctx.dataset.label}: ${sign}${val.toFixed(2)}% / yr`;
                }
                const rate = pt.rawRate;
                if (rate == null) return `${ctx.dataset.label}: No data`;
                const sign = rate > 0 ? "+" : "";
                return `${ctx.dataset.label}: ${sign}${rate.toLocaleString()} people / yr`;
              }
            }
          }
        }],
        scales: {
          x: {
            type: "linear",
            min: 1790,
            max: 2025,
            ticks: {
              stepSize: 20,
              callback: val => val.toString()
            },
            title: {
              display: true,
              text: "Year"
            }
          },
          y: {
            type: "linear",
            position: "right",
            min: toSymlog(-1000),
            max: toSymlog(100000),
            afterBuildTicks: axis => {
              if (!showAsPercent) {
                axis.ticks = SYMLOG_TICKS.map(v => ({ value: toSymlog(v), realVal: v }));
              }
            },
            title: {
              display: true,
              text: "People Added per Year (Log Scale)"
            },
            ticks: {
              callback: function (val, index, ticks) {
                if (showAsPercent) return `${val}%`;
                const real = ticks[index]?.realVal;
                return real != null ? real.toLocaleString() : "";
              }
            },
            grid: {
              color: ctx => (Math.abs(ctx.tick.value) < 1e-6 ? "#666" : "rgba(0, 0, 0, 0.1)")
            }
          }
        }
      }
    });

    const growthPctToggle = document.getElementById("growthPctToggle");
    if (growthPctToggle) {
      growthPctToggle.addEventListener("change", e => {
        showAsPercent = e.target.checked;
        const unitLabel = showAsPercent ? "Annualized %" : "People / yr";

        growthChart.data.datasets[0].label = `Charlotte (${unitLabel})`;
        growthChart.data.datasets[0].data = buildGrowthSeries("City", showAsPercent);

        growthChart.data.datasets[1].label = `Mecklenburg County (${unitLabel})`;
        growthChart.data.datasets[1].data = buildGrowthSeries("County", showAsPercent);

        TOWNS.forEach((t, idx) => {
          const ds = growthChart.data.datasets[2 + idx];
          ds.label = `${t.name} (${unitLabel})`;
          ds.data = buildGrowthSeries(t.name, showAsPercent, townData, townYears);
        });

        const yScale = growthChart.options.scales.y;
        if (showAsPercent) {
          delete yScale.min;
          delete yScale.max;
          yScale.title.text = "Annualized Growth Rate (%)";
        } else {
          yScale.min = toSymlog(-1000);
          yScale.max = toSymlog(100000);
          yScale.title.text = "People Added per Year (Log Scale)";
        }

        growthChart.update();
      });
    }
  }

  // Helper: computes percentage share (part / parent * 100)
  function buildShareSeries(partField, parentField) {
    return years.map(y => {
      const part = popData[y][partField];
      const parent = popData[y][parentField];
      if (typeof part !== "number" || typeof parent !== "number" || parent === 0) {
        return { x: y, y: null };
      }
      return {
        x: y,
        y: Number(((part / parent) * 100).toFixed(2)),
        part,
        parent
      };
    });
  }

  // Helper: town's percentage share of Mecklenburg County
  function buildTownShareSeries(townName) {
    return townYears.map(y => {
      const part = townData[y][townName];
      const parent = popData[y]?.County;
      if (typeof part !== "number" || typeof parent !== "number" || parent === 0) {
        return { x: y, y: null };
      }
      return {
        x: y,
        y: Number(((part / parent) * 100).toFixed(2)),
        part,
        parent
      };
    });
  }

  // 3. Share of Parent Population Chart
  const shareCanvas = document.getElementById("sharePopulationChart");
  if (shareCanvas) {
    const townShareDatasets = TOWNS.map(t => ({
      label: `${t.name}'s Share of County (%)`,
      data: buildTownShareSeries(t.name),
      borderColor: t.color,
      backgroundColor: t.color,
      borderWidth: 1.75,
      tension: 0.30,
      spanGaps: false,
      pointRadius: 2.5
    }));

    const shareChart = new Chart(shareCanvas.getContext("2d"), {
      type: "line",
      data: {
        datasets: [
          {
            label: "Charlotte's Share of Mecklenburg County (%)",
            data: buildShareSeries("City", "County"),
            borderColor: "#b4320a",
            backgroundColor: "#b4320a",
            tension: 0.30,
            spanGaps: true,
            pointRadius: 3.5
          },
          {
            label: "Mecklenburg's Share of North Carolina (%)",
            data: buildShareSeries("County", "State"),
            borderColor: "#0f5f05",
            backgroundColor: "#0f5f05",
            tension: 0.30,
            spanGaps: true,
            pointRadius: 3.5,
            hidden: true
          },
          {
            label: "Charlotte's Share of North Carolina (%)",
            data: buildShareSeries("City", "State"),
            borderColor: "#4a6fa5",
            backgroundColor: "#4a6fa5",
            tension: 0.30,
            spanGaps: true,
            pointRadius: 3.5
          },
          ...townShareDatasets
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: [touchClearPlugin,{
          annotation: ANNOTATION_CONFIG,
          tooltip: {
            callbacks: {
              title: items => `Year: ${items[0].parsed.x}`,
              label: ctx => {
                const pt = ctx.raw;
                if (pt.y == null) return `${ctx.dataset.label}: No data`;
                return `${ctx.dataset.label}: ${pt.y.toFixed(1)}% (${pt.part.toLocaleString()} of ${pt.parent.toLocaleString()})`;
              }
            }
          }
        }],
        scales: {
          x: {
            type: "linear",
            min: 1790,
            max: 2025,
            ticks: {
              stepSize: 20,
              callback: val => val.toString()
            },
            title: {
              display: true,
              text: "Year"
            }
          },
          y: {
            type: "linear",
            position: "right",
            beginAtZero: true,
            suggestedMax: 100,
            title: {
              display: true,
              text: "Share of Population (%)"
            },
            ticks: {
              callback: val => `${val}%`
            }
          }
        }
      }
    });

    const shareZoomToggle = document.getElementById("shareZoomToggle");
    if (shareZoomToggle) {
      shareZoomToggle.addEventListener("change", e => {
        const zoomStateShares = e.target.checked;
        shareChart.setDatasetVisibility(0, !zoomStateShares);

        if (zoomStateShares) {
          delete shareChart.options.scales.y.suggestedMax;
          shareChart.options.scales.y.title.text = "Share of North Carolina Population (%)";
        } else {
          shareChart.options.scales.y.suggestedMax = 100;
          shareChart.options.scales.y.title.text = "Share of Population (%)";
        }

        shareChart.update();
      });
    }
  }
});

const touchClearPlugin = {
    id: "touchClear",
    afterInit(chart) {
      const clearTooltip = () => {
        chart.setActiveElements([]);
        chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
        chart.update("none"); // Instant hide without re-animating lines
      };

      chart.canvas.addEventListener("touchend", clearTooltip, { passive: true });
      chart.canvas.addEventListener("touchcancel", clearTooltip, { passive: true });
    }
  };