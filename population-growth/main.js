document.addEventListener("DOMContentLoaded", () => {
  const years = Object.keys(popData).map(Number).sort((a, b) => a - b);

  const citySeries = years.map(y => ({ x: y, y: popData[y].City }));
  const countySeries = years.map(y => ({ x: y, y: popData[y].County }));
  const stateSeries = years.map(y => ({ x: y, y: popData[y].State }));

  const canvas = document.getElementById("populationChart");
  if (!canvas) return;

  const popChart = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: {
      datasets: [
        {
          label: "Charlotte (City)",
          data: citySeries,
          borderColor: "#b4320a",
          backgroundColor: "#b4320a",
          yAxisID: "yLocal",
          tension: 0.15,
          spanGaps: true,
          pointRadius: 3.5
        },
        {
          label: "Mecklenburg County",
          data: countySeries,
          borderColor: "#0f5f05",
          backgroundColor: "#0f5f05",
          yAxisID: "yLocal",
          tension: 0.15,
          pointRadius: 3.5
        }

      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false
      },
      plugins: {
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
      },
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
          position: "left",
          beginAtZero: true,
          title: {
            display: true,
            text: "City & County Population"
          },
          ticks: {
            callback: val => val.toLocaleString()
          }
        },
        yState: {
          type: "linear",
          position: "right",
          beginAtZero: true,
          grid: { drawOnChartArea: false },
          title: {
            display: true,
            text: "State Population"
          },
          ticks: {
            callback: val => `${(val / 1e6).toFixed(1)}M`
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
      popChart.options.scales.yState.type = scaleType;
      popChart.update();
    });
  }
});