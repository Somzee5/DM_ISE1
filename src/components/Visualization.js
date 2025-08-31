import React, { useState, useEffect } from 'react';
import { Card, Button, Row, Col, Form, Nav, Tab, Badge } from 'react-bootstrap';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement, RadialLinearScale } from 'chart.js';
import { Line, Bar, Scatter, Doughnut, Radar } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);

const Visualization = ({ data, showAlert }) => {
  const [selectedChart, setSelectedChart] = useState('histogram');
  const [xColumn, setXColumn] = useState('');
  const [yColumn, setYColumn] = useState('');
  const [colorColumn, setColorColumn] = useState('');
  const [chartData, setChartData] = useState(null);
  const [chartOptions, setChartOptions] = useState({});
  const [numericColumns, setNumericColumns] = useState([]);
  const [categoricalColumns, setCategoricalColumns] = useState([]);

  useEffect(() => {
    if (data && data.length > 0) {
      const columns = Object.keys(data[0]);
      setNumericColumns(columns.filter(col => !isNaN(data[0][col])));
      setCategoricalColumns(columns.filter(col => isNaN(data[0][col])));
      
      if (numericColumns.length > 0) {
        setXColumn(numericColumns[0]);
        setYColumn(numericColumns[1] || numericColumns[0]);
      }
    }
  }, [data]);

  useEffect(() => {
    if (data && xColumn && yColumn) {
      generateChart();
    }
  }, [selectedChart, xColumn, yColumn, colorColumn, data]);

  const generateChart = () => {
    if (!data || !xColumn || !yColumn) return;

    try {
      switch (selectedChart) {
        case 'histogram':
          generateHistogram();
          break;
        case 'scatter':
          generateScatterPlot();
          break;
        case 'line':
          generateLineChart();
          break;
        case 'bar':
          generateBarChart();
          break;
        case 'correlation':
          generateCorrelationHeatmap();
          break;
        case 'distribution':
          generateDistributionChart();
          break;
        case 'boxplot':
          generateBoxPlot();
          break;
        default:
          break;
      }
    } catch (error) {
      showAlert(`Error generating chart: ${error.message}`, 'danger');
    }
  };

  const generateHistogram = () => {
    const values = data.map(row => parseFloat(row[xColumn])).filter(val => !isNaN(val));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = Math.min(20, Math.ceil(Math.sqrt(values.length)));
    const binSize = (max - min) / binCount;
    
    const bins = new Array(binCount).fill(0);
    values.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binSize), binCount - 1);
      bins[binIndex]++;
    });
    
    const labels = bins.map((_, index) => {
      const start = min + index * binSize;
      const end = min + (index + 1) * binSize;
      return `${start.toFixed(2)}-${end.toFixed(2)}`;
    });
    
    setChartData({
      labels,
      datasets: [{
        label: `Distribution of ${xColumn}`,
        data: bins,
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1
      }]
    });
    
    setChartOptions({
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Histogram of ${xColumn}`
        },
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Frequency'
          }
        },
        x: {
          title: {
            display: true,
            text: xColumn
          }
        }
      }
    });
  };

  const generateScatterPlot = () => {
    const points = data
      .map(row => ({
        x: parseFloat(row[xColumn]),
        y: parseFloat(row[yColumn])
      }))
      .filter(point => !isNaN(point.x) && !isNaN(point.y));
    
    setChartData({
      datasets: [{
        label: `${yColumn} vs ${xColumn}`,
        data: points,
        backgroundColor: colorColumn ? generateColors(points.length) : 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1,
        pointRadius: 4
      }]
    });
    
    setChartOptions({
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Scatter Plot: ${yColumn} vs ${xColumn}`
        }
      },
      scales: {
        x: {
          type: 'linear',
          title: {
            display: true,
            text: xColumn
          }
        },
        y: {
          type: 'linear',
          title: {
            display: true,
            text: yColumn
          }
        }
      }
    });
  };

  const generateLineChart = () => {
    const sortedData = data
      .map(row => ({
        x: parseFloat(row[xColumn]),
        y: parseFloat(row[yColumn])
      }))
      .filter(point => !isNaN(point.x) && !isNaN(point.y))
      .sort((a, b) => a.x - b.x);
    
    setChartData({
      labels: sortedData.map(point => point.x.toFixed(2)),
      datasets: [{
        label: `${yColumn} over ${xColumn}`,
        data: sortedData.map(point => point.y),
        borderColor: 'rgba(102, 126, 234, 1)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.1,
        fill: true
      }]
    });
    
    setChartOptions({
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Line Chart: ${yColumn} over ${xColumn}`
        }
      },
      scales: {
        y: {
          title: {
            display: true,
            text: yColumn
          }
        },
        x: {
          title: {
            display: true,
            text: xColumn
          }
        }
      }
    });
  };

  const generateBarChart = () => {
    const categories = [...new Set(data.map(row => row[xColumn]))];
    const values = categories.map(cat => {
      const categoryData = data.filter(row => row[xColumn] === cat);
      return categoryData.reduce((sum, row) => sum + (parseFloat(row[yColumn]) || 0), 0) / categoryData.length;
    });
    
    setChartData({
      labels: categories,
      datasets: [{
        label: `Average ${yColumn} by ${xColumn}`,
        data: values,
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1
      }]
    });
    
    setChartOptions({
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Bar Chart: ${yColumn} by ${xColumn}`
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: yColumn
          }
        },
        x: {
          title: {
            display: true,
            text: xColumn
          }
        }
      }
    });
  };

  const generateCorrelationHeatmap = () => {
    const numericCols = numericColumns.slice(0, 8); // Limit to 8 columns for readability
    const correlationMatrix = numericCols.map(col1 => 
      numericCols.map(col2 => {
        if (col1 === col2) return 1;
        return calculateCorrelation(col1, col2);
      })
    );
    
    setChartData({
      labels: numericCols,
      datasets: numericCols.map((col, index) => ({
        label: col,
        data: correlationMatrix[index],
        backgroundColor: correlationMatrix[index].map(corr => 
          corr > 0 
            ? `rgba(0, 255, 0, ${Math.abs(corr) * 0.8})`
            : `rgba(255, 0, 0, ${Math.abs(corr) * 0.8})`
        ),
        borderColor: 'rgba(255, 255, 255, 0.8)',
        borderWidth: 1
      }))
    });
    
    setChartOptions({
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: 'Correlation Heatmap'
        },
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          title: {
            display: true,
            text: 'Features'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Features'
          }
        }
      }
    });
  };

  const generateDistributionChart = () => {
    const values = data.map(row => parseFloat(row[xColumn])).filter(val => !isNaN(val));
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
    
    // Generate normal distribution curve
    const xRange = Array.from({ length: 100 }, (_, i) => mean - 3 * std + (6 * std * i) / 99);
    const yValues = xRange.map(x => 
      (1 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((x - mean) / std, 2))
    );
    
    setChartData({
      labels: xRange.map(x => x.toFixed(2)),
      datasets: [{
        label: 'Normal Distribution',
        data: yValues,
        borderColor: 'rgba(102, 126, 234, 1)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        fill: true,
        tension: 0.1
      }]
    });
    
    setChartOptions({
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Distribution of ${xColumn} (μ=${mean.toFixed(2)}, σ=${std.toFixed(2)})`
        }
      },
      scales: {
        y: {
          title: {
            display: true,
            text: 'Probability Density'
          }
        },
        x: {
          title: {
            display: true,
            text: xColumn
          }
        }
      }
    });
  };

  const generateBoxPlot = () => {
    const values = data.map(row => parseFloat(row[xColumn])).filter(val => !isNaN(val));
    const sorted = values.sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q2 = sorted[Math.floor(sorted.length * 0.5)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    const outliers = values.filter(v => v < lowerBound || v > upperBound);
    const inliers = values.filter(v => v >= lowerBound && v <= upperBound);
    
    setChartData({
      labels: ['Box Plot'],
      datasets: [{
        label: xColumn,
        data: [{
          min: Math.min(...inliers),
          q1: q1,
          median: q2,
          q3: q3,
          max: Math.max(...inliers)
        }],
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2
      }]
    });
    
    setChartOptions({
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Box Plot of ${xColumn}`
        }
      },
      scales: {
        y: {
          title: {
            display: true,
            text: xColumn
          }
        }
      }
    });
  };

  const calculateCorrelation = (col1, col2) => {
    const values1 = data.map(row => parseFloat(row[col1])).filter(val => !isNaN(val));
    const values2 = data.map(row => parseFloat(row[col2])).filter(val => !isNaN(val));
    
    if (values1.length !== values2.length || values1.length === 0) return 0;
    
    const mean1 = values1.reduce((a, b) => a + b, 0) / values1.length;
    const mean2 = values2.reduce((a, b) => a + b, 0) / values2.length;
    
    let numerator = 0;
    let denom1 = 0;
    let denom2 = 0;
    
    for (let i = 0; i < values1.length; i++) {
      const diff1 = values1[i] - mean1;
      const diff2 = values2[i] - mean2;
      numerator += diff1 * diff2;
      denom1 += diff1 * diff1;
      denom2 += diff2 * diff2;
    }
    
    const denominator = Math.sqrt(denom1 * denom2);
    return denominator === 0 ? 0 : (numerator / denominator);
  };

  const generateColors = (count) => {
    const colors = [];
    for (let i = 0; i < count; i++) {
      const hue = (i * 137.508) % 360;
      colors.push(`hsla(${hue}, 70%, 60%, 0.6)`);
    }
    return colors;
  };

  const exportChart = () => {
    if (chartData) {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `${selectedChart}_${xColumn}_${yColumn}.png`;
        link.href = canvas.toDataURL();
        link.click();
      }
    }
  };

  if (!data || data.length === 0) {
    return <div>No data available for visualization.</div>;
  }

  return (
    <div>
      <h2 className="text-center mb-4">📊 Data Visualization</h2>
      
      <Row>
        <Col md={3}>
          <Card className="sidebar">
            <Card.Header>
              <h5>⚙️ Chart Configuration</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>📊 Chart Type</Form.Label>
                  <Form.Select 
                    value={selectedChart} 
                    onChange={(e) => setSelectedChart(e.target.value)}
                  >
                    <option value="histogram">📊 Histogram</option>
                    <option value="scatter">🔵 Scatter Plot</option>
                    <option value="line">📈 Line Chart</option>
                    <option value="bar">📊 Bar Chart</option>
                    <option value="correlation">🔥 Correlation Heatmap</option>
                    <option value="distribution">📈 Distribution</option>
                    <option value="boxplot">📦 Box Plot</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>📏 X-Axis Column</Form.Label>
                  <Form.Select 
                    value={xColumn} 
                    onChange={(e) => setXColumn(e.target.value)}
                  >
                    <option value="">Select column</option>
                    {Object.keys(data[0] || {}).map((col, index) => (
                      <option key={index} value={col}>{col}</option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {selectedChart !== 'histogram' && selectedChart !== 'correlation' && selectedChart !== 'distribution' && selectedChart !== 'boxplot' && (
                  <Form.Group className="mb-3">
                    <Form.Label>📐 Y-Axis Column</Form.Label>
                    <Form.Select 
                      value={yColumn} 
                      onChange={(e) => setYColumn(e.target.value)}
                    >
                      <option value="">Select column</option>
                      {Object.keys(data[0] || {}).map((col, index) => (
                        <option key={index} value={col}>{col}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                )}

                {selectedChart === 'scatter' && (
                  <Form.Group className="mb-3">
                    <Form.Label>🎨 Color Column (Optional)</Form.Label>
                    <Form.Select 
                      value={colorColumn} 
                      onChange={(e) => setColorColumn(e.target.value)}
                    >
                      <option value="">No color grouping</option>
                      {Object.keys(data[0] || {}).map((col, index) => (
                        <option key={index} value={col}>{col}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                )}
              </Form>
              
              <hr />
              
              <div className="d-grid">
                <Button 
                  variant="outline-primary" 
                  className="btn-custom"
                  onClick={exportChart}
                  disabled={!chartData}
                >
                  💾 Export Chart
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={9}>
          <Card className="chart-container">
            <Card.Header>
              <h5>📊 Chart Display</h5>
              {chartData && (
                <small className="text-muted">
                  {selectedChart.charAt(0).toUpperCase() + selectedChart.slice(1)} of {xColumn}
                  {yColumn && yColumn !== xColumn ? ` vs ${yColumn}` : ''}
                </small>
              )}
            </Card.Header>
            <Card.Body>
              {chartData ? (
                <div style={{ height: '500px', position: 'relative' }}>
                  {selectedChart === 'histogram' && (
                    <Bar data={chartData} options={chartOptions} />
                  )}
                  {selectedChart === 'scatter' && (
                    <Scatter data={chartData} options={chartOptions} />
                  )}
                  {selectedChart === 'line' && (
                    <Line data={chartData} options={chartOptions} />
                  )}
                  {selectedChart === 'bar' && (
                    <Bar data={chartData} options={chartOptions} />
                  )}
                  {selectedChart === 'correlation' && (
                    <Bar data={chartData} options={chartOptions} />
                  )}
                  {selectedChart === 'distribution' && (
                    <Line data={chartData} options={chartOptions} />
                  )}
                  {selectedChart === 'boxplot' && (
                    <Bar data={chartData} options={chartOptions} />
                  )}
                </div>
              ) : (
                <div className="text-center p-5">
                  <h4>Select chart type and columns to generate visualization</h4>
                  <p className="text-muted">
                    Choose from histogram, scatter plot, line chart, bar chart, correlation heatmap, distribution, or box plot
                  </p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Visualization;
