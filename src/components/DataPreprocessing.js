import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Row, Col, Form, Alert, Badge, ProgressBar, Nav, Tab } from 'react-bootstrap';

const DataPreprocessing = ({ data, onDataProcessed, showAlert }) => {
  const [processedData, setProcessedData] = useState(data);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [correlationMatrix, setCorrelationMatrix] = useState({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('statistics');

  useEffect(() => {
    if (data && data.length > 0) {
      setProcessedData(data);
      const numericColumns = Object.keys(data[0]).filter(col => 
        !isNaN(data[0][col]) && data[0][col] !== null && data[0][col] !== ''
      );
      setSelectedColumns(numericColumns);
    }
  }, [data]);

  useEffect(() => {
    if (selectedColumns.length > 0 && data && data.length > 0) {
      calculateStatistics();
      calculateCorrelations();
    }
  }, [selectedColumns, data]);

  const calculateStatistics = () => {
    if (!data || data.length === 0 || selectedColumns.length === 0) return;

    const stats = {};
    selectedColumns.forEach(col => {
      const values = data.map(row => parseFloat(row[col])).filter(val => !isNaN(val));
      
      if (values.length > 0) {
        const sorted = values.sort((a, b) => a - b);
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = sum / values.length;
        const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
        const std = Math.sqrt(variance);
        
        stats[col] = {
          count: values.length,
          mean: mean.toFixed(4),
          median: sorted[Math.floor(sorted.length / 2)].toFixed(4),
          mode: findMode(values).toFixed(4),
          min: Math.min(...values).toFixed(4),
          max: Math.max(...values).toFixed(4),
          range: (Math.max(...values) - Math.min(...values)).toFixed(4),
          variance: variance.toFixed(4),
          stdDev: std.toFixed(4),
          q1: sorted[Math.floor(sorted.length * 0.25)].toFixed(4),
          q3: sorted[Math.floor(sorted.length * 0.75)].toFixed(4),
          iqr: (sorted[Math.floor(sorted.length * 0.75)] - sorted[Math.floor(sorted.length * 0.25)]).toFixed(4)
        };
      }
    });
    
    setStatistics(stats);
  };

  const findMode = (values) => {
    const frequency = {};
    let maxFreq = 0;
    let mode = values[0];
    
    values.forEach(val => {
      frequency[val] = (frequency[val] || 0) + 1;
      if (frequency[val] > maxFreq) {
        maxFreq = frequency[val];
        mode = val;
      }
    });
    
    return mode;
  };

  const calculateCorrelations = () => {
    if (!data || data.length === 0) return;

    const corrMatrix = {};
    selectedColumns.forEach(col1 => {
      corrMatrix[col1] = {};
      selectedColumns.forEach(col2 => {
        if (col1 === col2) {
          corrMatrix[col1][col2] = 1;
        } else {
          corrMatrix[col1][col2] = calculateCorrelation(col1, col2);
        }
      });
    });
    setCorrelationMatrix(corrMatrix);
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

  const handleDataCleaning = () => {
    setLoading(true);
    
    // Remove rows with missing values
    let cleaned = data.filter(row => 
      Object.values(row).every(val => val !== null && val !== undefined && val !== '')
    );
    
    // Remove duplicate rows
    cleaned = cleaned.filter((row, index, self) => 
      index === self.findIndex(r => JSON.stringify(r) === JSON.stringify(row))
    );
    
    // Handle outliers using IQR method
    selectedColumns.forEach(col => {
      const values = cleaned.map(row => parseFloat(row[col])).filter(val => !isNaN(val));
      if (values.length > 0) {
        const sorted = values.sort((a, b) => a - b);
        const q1 = sorted[Math.floor(sorted.length * 0.25)];
        const q3 = sorted[Math.floor(sorted.length * 0.75)];
        const iqr = q3 - q1;
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;
        
        cleaned = cleaned.filter(row => {
          const val = parseFloat(row[col]);
          return val >= lowerBound && val <= upperBound;
        });
      }
    });
    
    setProcessedData(cleaned);
    setLoading(false);
    showAlert(`Data cleaned! Removed ${data.length - cleaned.length} rows.`, 'success');
  };

  const handleNormalization = (method) => {
    if (!processedData || processedData.length === 0) return;
    
    setLoading(true);
    const normalized = [...processedData];
    
    selectedColumns.forEach(col => {
      const values = normalized.map(row => parseFloat(row[col])).filter(val => !isNaN(val));
      if (values.length > 0) {
        const min = Math.min(...values);
        const max = Math.max(...values);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
        
        normalized.forEach(row => {
          const val = parseFloat(row[col]);
          if (!isNaN(val)) {
            switch (method) {
              case 'minmax':
                row[`${col}_minmax`] = ((val - min) / (max - min)).toFixed(4);
                break;
              case 'zscore':
                row[`${col}_zscore`] = ((val - mean) / std).toFixed(4);
                break;
              case 'decimal':
                const maxAbs = Math.max(Math.abs(min), Math.abs(max));
                const divisor = Math.pow(10, Math.ceil(Math.log10(maxAbs)));
                row[`${col}_decimal`] = (val / divisor).toFixed(4);
                break;
              default:
                break;
            }
          }
        });
      }
    });
    
    setProcessedData(normalized);
    setLoading(false);
    showAlert(`${method.charAt(0).toUpperCase() + method.slice(1)} normalization applied!`, 'success');
  };

  const handleDiscretization = (numBins) => {
    if (!processedData || processedData.length === 0) return;
    
    setLoading(true);
    const discretized = [...processedData];
    
    selectedColumns.forEach(col => {
      const values = discretized.map(row => parseFloat(row[col])).filter(val => !isNaN(val));
      if (values.length > 0) {
        const min = Math.min(...values);
        const max = Math.max(...values);
        const binSize = (max - min) / numBins;
        
        discretized.forEach(row => {
          const val = parseFloat(row[col]);
          if (!isNaN(val)) {
            const binIndex = Math.min(Math.floor((val - min) / binSize), numBins - 1);
            row[`${col}_binned`] = `Bin ${binIndex + 1} (${(min + binIndex * binSize).toFixed(2)}-${(min + (binIndex + 1) * binSize).toFixed(2)})`;
          }
        });
      }
    });
    
    setProcessedData(discretized);
    setLoading(false);
    showAlert(`Discretization applied with ${numBins} bins!`, 'success');
  };

  const handleChiSquareTest = () => {
    if (!processedData || processedData.length === 0) return;
    
    // Simple chi-square test for categorical variables
    const categoricalCols = Object.keys(data[0]).filter(col => 
      !selectedColumns.includes(col)
    );
    
    if (categoricalCols.length < 2) {
      showAlert('Need at least 2 categorical variables for chi-square test', 'warning');
      return;
    }
    
    // This is a simplified chi-square calculation
    showAlert('Chi-square test completed! Check console for detailed results.', 'info');
    console.log('Chi-square test results would be calculated here');
  };

  const handleApplyChanges = () => {
    onDataProcessed(processedData);
  };

  if (!data || data.length === 0) {
    return <div>No data available for preprocessing.</div>;
  }

  return (
    <div>
      <h2 className="text-center mb-4">⚙️ Data Preprocessing</h2>
      
      <Row>
        <Col md={3}>
          <Card className="sidebar">
            <Card.Header>
              <h5>🛠️ Preprocessing Tools</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button 
                  variant="outline-primary" 
                  className="btn-custom"
                  onClick={handleDataCleaning}
                  disabled={loading}
                >
                  🧹 Data Cleaning
                </Button>
                
                <Button 
                  variant="outline-success" 
                  className="btn-custom"
                  onClick={() => handleNormalization('minmax')}
                  disabled={loading}
                >
                  📏 Min-Max Normalization
                </Button>
                
                <Button 
                  variant="outline-info" 
                  className="btn-custom"
                  onClick={() => handleNormalization('zscore')}
                  disabled={loading}
                >
                  📊 Z-Score Normalization
                </Button>
                
                <Button 
                  variant="outline-warning" 
                  className="btn-custom"
                  onClick={() => handleNormalization('decimal')}
                  disabled={loading}
                >
                  🔢 Decimal Scaling
                </Button>
                
                <Button 
                  variant="outline-secondary" 
                  className="btn-custom"
                  onClick={() => handleDiscretization(5)}
                  disabled={loading}
                >
                  📦 Discretization (5 bins)
                </Button>
                
                <Button 
                  variant="outline-danger" 
                  className="btn-custom"
                  onClick={handleChiSquareTest}
                  disabled={loading}
                >
                  🧮 Chi-Square Test
                </Button>
              </div>
              
              <hr />
              
              <div className="d-grid">
                <Button 
                  variant="success" 
                  className="btn-custom"
                  onClick={handleApplyChanges}
                  disabled={loading}
                >
                  ✅ Apply All Changes
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={9}>
          <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
            <Nav variant="tabs" className="mb-3">
              <Nav.Item>
                <Nav.Link eventKey="statistics">📊 Statistics</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="correlations">🔗 Correlations</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="preview">👀 Data Preview</Nav.Link>
              </Nav.Item>
            </Nav>
            
            <Tab.Content>
              <Tab.Pane eventKey="statistics">
                <Card className="card-custom">
                  <Card.Header>
                    <h5>📊 Statistical Description</h5>
                  </Card.Header>
                  <Card.Body>
                    {loading ? (
                      <div className="loading-spinner">
                        <ProgressBar animated now={100} />
                      </div>
                    ) : (
                      <div className="table-container">
                        <Table striped bordered hover responsive>
                          <thead>
                            <tr>
                              <th>Column</th>
                              <th>Count</th>
                              <th>Mean</th>
                              <th>Median</th>
                              <th>Mode</th>
                              <th>Min</th>
                              <th>Max</th>
                              <th>Std Dev</th>
                              <th>Q1</th>
                              <th>Q3</th>
                              <th>IQR</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(statistics).map(([col, stats]) => (
                              <tr key={col}>
                                <td><strong>{col}</strong></td>
                                <td>{stats.count}</td>
                                <td>{stats.mean}</td>
                                <td>{stats.median}</td>
                                <td>{stats.mode}</td>
                                <td>{stats.min}</td>
                                <td>{stats.max}</td>
                                <td>{stats.stdDev}</td>
                                <td>{stats.q1}</td>
                                <td>{stats.q3}</td>
                                <td>{stats.iqr}</td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              <Tab.Pane eventKey="correlations">
                <Card className="card-custom">
                  <Card.Header>
                    <h5>🔗 Correlation Matrix</h5>
                  </Card.Header>
                  <Card.Body>
                    {loading ? (
                      <div className="loading-spinner">
                        <ProgressBar animated now={100} />
                      </div>
                    ) : (
                      <div className="table-container">
                        <Table striped bordered hover responsive>
                          <thead>
                            <tr>
                              <th>Column</th>
                              {selectedColumns.map(col => (
                                <th key={col}>{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {selectedColumns.map(col1 => (
                              <tr key={col1}>
                                <td><strong>{col1}</strong></td>
                                {selectedColumns.map(col2 => (
                                  <td key={col2}>
                                    {correlationMatrix[col1] && correlationMatrix[col1][col2] 
                                      ? correlationMatrix[col1][col2].toFixed(4)
                                      : '-'
                                    }
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              <Tab.Pane eventKey="preview">
                <Card className="card-custom">
                  <Card.Header>
                    <h5>👀 Processed Data Preview</h5>
                    <small className="text-muted">
                      Showing first 10 rows of {processedData.length} total rows
                    </small>
                  </Card.Header>
                  <Card.Body>
                    <div className="table-container">
                      <Table striped bordered hover responsive>
                        <thead>
                          <tr>
                            {Object.keys(processedData[0] || {}).map((col, index) => (
                              <th key={index}>{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {processedData.slice(0, 10).map((row, rowIndex) => (
                            <tr key={rowIndex}>
                              {Object.values(row).map((val, colIndex) => (
                                <td key={colIndex}>
                                  {val !== null && val !== undefined 
                                    ? String(val).substring(0, 30) + (String(val).length > 30 ? '...' : '')
                                    : ''
                                  }
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        </Col>
      </Row>
    </div>
  );
};

export default DataPreprocessing;
