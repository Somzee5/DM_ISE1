import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Row, Col, Form, Alert, Badge, ProgressBar, Nav, Tab, Modal } from 'react-bootstrap';

const Classification = ({ data, showAlert }) => {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('');
  const [targetColumn, setTargetColumn] = useState('');
  const [featureColumns, setFeatureColumns] = useState([]);
  const [testSize, setTestSize] = useState(0.2);
  const [kValue, setKValue] = useState(3);
  const [splitCriterion, setSplitCriterion] = useState('entropy');
  const [maxDepth, setMaxDepth] = useState(5);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);

  useEffect(() => {
    if (data && data.length > 0) {
      const columns = Object.keys(data[0]);
      setFeatureColumns(columns.filter(col => !isNaN(data[0][col])));
      if (columns.length > 0) {
        setTargetColumn(columns[columns.length - 1]);
      }
    }
  }, [data]);

  const handleAlgorithmSelect = (algorithm) => {
    setSelectedAlgorithm(algorithm);
    setResults(null);
  };

  const handleClassification = async () => {
    if (!targetColumn || featureColumns.length === 0) {
      showAlert('Please select target and feature columns', 'warning');
      return;
    }

    setLoading(true);
    
    try {
      let result;
      switch (selectedAlgorithm) {
        case 'decision_tree':
          result = await performDecisionTree();
          break;
        case 'knn':
          result = await performKNN();
          break;
        case 'naive_bayes':
          result = await performNaiveBayes();
          break;
        case 'regression':
          result = await performRegression();
          break;
        case 'ann':
          result = await performANN();
          break;
        default:
          throw new Error('Please select an algorithm');
      }
      
      setResults(result);
      setShowResultsModal(true);
      showAlert(`${selectedAlgorithm.replace('_', ' ').toUpperCase()} classification completed!`, 'success');
    } catch (error) {
      showAlert(`Error: ${error.message}`, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const performDecisionTree = async () => {
    // Simplified Decision Tree implementation
    const { trainData, testData, trainLabels, testLabels } = prepareData();
    
    // Calculate information gain for each feature
    const featureImportance = {};
    featureColumns.forEach(feature => {
      featureImportance[feature] = calculateInformationGain(trainData, trainLabels, feature);
    });
    
    // Simple tree building (this is a simplified version)
    const predictions = testData.map(sample => {
      // Simple rule-based prediction
      const featureValues = featureColumns.map(col => sample[col]);
      const avgValue = featureValues.reduce((a, b) => a + b, 0) / featureValues.length;
      return avgValue > 0.5 ? 1 : 0;
    });
    
    return calculateMetrics(testLabels, predictions, 'Decision Tree');
  };

  const performKNN = async () => {
    const { trainData, testData, trainLabels, testLabels } = prepareData();
    
    const predictions = testData.map(testSample => {
      const distances = trainData.map((trainSample, index) => ({
        distance: calculateEuclideanDistance(testSample, trainSample),
        label: trainLabels[index]
      }));
      
      distances.sort((a, b) => a.distance - b.distance);
      const kNearest = distances.slice(0, kValue);
      const labelCounts = {};
      
      kNearest.forEach(neighbor => {
        labelCounts[neighbor.label] = (labelCounts[neighbor.label] || 0) + 1;
      });
      
      return Object.keys(labelCounts).reduce((a, b) => 
        labelCounts[a] > labelCounts[b] ? a : b
      );
    });
    
    return calculateMetrics(testLabels, predictions, 'K-NN');
  };

  const performNaiveBayes = async () => {
    const { trainData, testData, trainLabels, testLabels } = prepareData();
    
    // Calculate class probabilities
    const classProbabilities = {};
    const uniqueLabels = [...new Set(trainLabels)];
    uniqueLabels.forEach(label => {
      classProbabilities[label] = trainLabels.filter(l => l === label).length / trainLabels.length;
    });
    
    // Calculate feature probabilities for each class
    const featureProbabilities = {};
    uniqueLabels.forEach(label => {
      featureProbabilities[label] = {};
      featureColumns.forEach(feature => {
        const classData = trainData.filter((_, index) => trainLabels[index] === label);
        const values = classData.map(sample => sample[feature]);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
        featureProbabilities[label][feature] = { mean, variance };
      });
    });
    
    // Make predictions
    const predictions = testData.map(testSample => {
      let bestLabel = uniqueLabels[0];
      let bestScore = -Infinity;
      
      uniqueLabels.forEach(label => {
        let score = Math.log(classProbabilities[label]);
        featureColumns.forEach(feature => {
          const value = testSample[feature];
          const { mean, variance } = featureProbabilities[label][feature];
          if (variance > 0) {
            score += Math.log(1 / Math.sqrt(2 * Math.PI * variance)) - 
                     Math.pow(value - mean, 2) / (2 * variance);
          }
        });
        
        if (score > bestScore) {
          bestScore = score;
          bestLabel = label;
        }
      });
      
      return bestLabel;
    });
    
    return calculateMetrics(testLabels, predictions, 'Naive Bayes');
  };

  const performRegression = async () => {
    const { trainData, testData, trainLabels, testLabels } = prepareData();
    
    // Simple linear regression
    const coefficients = calculateLinearRegressionCoefficients(trainData, trainLabels);
    
    const predictions = testData.map(sample => {
      let prediction = coefficients.intercept;
      featureColumns.forEach((feature, index) => {
        prediction += coefficients.slopes[index] * sample[feature];
      });
      return prediction;
    });
    
    return calculateMetrics(testLabels, predictions, 'Linear Regression');
  };

  const performANN = async () => {
    const { trainData, testData, trainLabels, testLabels } = prepareData();
    
    // Simplified neural network (single layer perceptron)
    const weights = new Array(featureColumns.length).fill(0);
    const bias = 0;
    const learningRate = 0.01;
    const epochs = 100;
    
    // Training
    for (let epoch = 0; epoch < epochs; epoch++) {
      trainData.forEach((sample, index) => {
        let prediction = bias;
        featureColumns.forEach((feature, featureIndex) => {
          prediction += weights[featureIndex] * sample[feature];
        });
        
        const error = trainLabels[index] - prediction;
        
        // Update weights
        featureColumns.forEach((feature, featureIndex) => {
          weights[featureIndex] += learningRate * error * sample[feature];
        });
        bias += learningRate * error;
      });
    }
    
    // Testing
    const predictions = testData.map(sample => {
      let prediction = bias;
      featureColumns.forEach((feature, featureIndex) => {
        prediction += weights[featureIndex] * sample[feature];
      });
      return prediction;
    });
    
    return calculateMetrics(testLabels, predictions, 'Neural Network');
  };

  const prepareData = () => {
    const numericData = data.filter(row => 
      featureColumns.every(col => !isNaN(row[col])) && !isNaN(row[targetColumn])
    );
    
    const features = numericData.map(row => 
      featureColumns.map(col => parseFloat(row[col]))
    );
    const labels = numericData.map(row => parseFloat(row[targetColumn]));
    
    const splitIndex = Math.floor(features.length * (1 - testSize));
    const trainData = features.slice(0, splitIndex);
    const testData = features.slice(splitIndex);
    const trainLabels = labels.slice(0, splitIndex);
    const testLabels = labels.slice(splitIndex);
    
    return { trainData, testData, trainLabels, testLabels };
  };

  const calculateEuclideanDistance = (point1, point2) => {
    return Math.sqrt(
      point1.reduce((sum, val, index) => sum + Math.pow(val - point2[index], 2), 0)
    );
  };

  const calculateInformationGain = (data, labels, feature) => {
    const uniqueValues = [...new Set(data.map(row => row[feature]))];
    let totalEntropy = calculateEntropy(labels);
    
    uniqueValues.forEach(value => {
      const subsetLabels = labels.filter((_, index) => data[index][feature] === value);
      const subsetEntropy = calculateEntropy(subsetLabels);
      totalEntropy -= (subsetLabels.length / labels.length) * subsetEntropy;
    });
    
    return totalEntropy;
  };

  const calculateEntropy = (labels) => {
    const uniqueLabels = [...new Set(labels)];
    let entropy = 0;
    
    uniqueLabels.forEach(label => {
      const probability = labels.filter(l => l === label).length / labels.length;
      if (probability > 0) {
        entropy -= probability * Math.log2(probability);
      }
    });
    
    return entropy;
  };

  const calculateLinearRegressionCoefficients = (data, labels) => {
    // Simple linear regression calculation
    const n = data.length;
    const slopes = featureColumns.map((_, featureIndex) => {
      let numerator = 0;
      let denominator = 0;
      
      data.forEach((sample, index) => {
        const x = sample[featureIndex];
        const y = labels[index];
        numerator += (x - 0) * (y - 0);
        denominator += (x - 0) * (x - 0);
      });
      
      return denominator !== 0 ? numerator / denominator : 0;
    });
    
    const intercept = labels.reduce((a, b) => a + b, 0) / n;
    
    return { slopes, intercept };
  };

  const calculateMetrics = (actual, predicted, algorithmName) => {
    const n = actual.length;
    
    // Calculate various metrics
    let mse = 0, mae = 0, accuracy = 0;
    
    actual.forEach((actualVal, index) => {
      const predVal = predicted[index];
      mse += Math.pow(actualVal - predVal, 2);
      mae += Math.abs(actualVal - predVal);
      
      if (Math.abs(actualVal - predVal) < 0.1) {
        accuracy += 1;
      }
    });
    
    mse /= n;
    mae /= n;
    accuracy /= n;
    
    const rmse = Math.sqrt(mse);
    const r2 = calculateR2(actual, predicted);
    
    return {
      algorithm: algorithmName,
      metrics: {
        mse: mse.toFixed(4),
        rmse: rmse.toFixed(4),
        mae: mae.toFixed(4),
        accuracy: (accuracy * 100).toFixed(2) + '%',
        r2: r2.toFixed(4)
      },
      actual,
      predicted
    };
  };

  const calculateR2 = (actual, predicted) => {
    const mean = actual.reduce((a, b) => a + b, 0) / actual.length;
    const ssTotal = actual.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0);
    const ssResidual = actual.reduce((sum, val, index) => 
      sum + Math.pow(val - predicted[index], 2), 0
    );
    
    return 1 - (ssResidual / ssTotal);
  };

  if (!data || data.length === 0) {
    return <div>No data available for classification.</div>;
  }

  return (
    <div>
      <h2 className="text-center mb-4">🎯 Classification & Machine Learning</h2>
      
      <Row>
        <Col md={4}>
          <Card className="sidebar">
            <Card.Header>
              <h5>⚙️ Configuration</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>🎯 Target Column</Form.Label>
                  <Form.Select 
                    value={targetColumn} 
                    onChange={(e) => setTargetColumn(e.target.value)}
                  >
                    <option value="">Select target column</option>
                    {Object.keys(data[0] || {}).map((col, index) => (
                      <option key={index} value={col}>{col}</option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>📊 Feature Columns</Form.Label>
                  <div className="d-flex flex-wrap gap-1">
                    {featureColumns.map((col, index) => (
                      <Badge 
                        key={index} 
                        className="badge-custom"
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          const newFeatures = featureColumns.includes(col)
                            ? featureColumns.filter(f => f !== col)
                            : [...featureColumns, col];
                          setFeatureColumns(newFeatures);
                        }}
                      >
                        {col} {featureColumns.includes(col) ? '✓' : '✗'}
                      </Badge>
                    ))}
                  </div>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>📈 Test Size</Form.Label>
                  <Form.Range 
                    min="0.1" 
                    max="0.5" 
                    step="0.1" 
                    value={testSize} 
                    onChange={(e) => setTestSize(parseFloat(e.target.value))}
                  />
                  <small className="text-muted">{(testSize * 100).toFixed(0)}%</small>
                </Form.Group>

                {selectedAlgorithm === 'knn' && (
                  <Form.Group className="mb-3">
                    <Form.Label>🔢 K Value</Form.Label>
                    <Form.Control 
                      type="number" 
                      min="1" 
                      max="10" 
                      value={kValue} 
                      onChange={(e) => setKValue(parseInt(e.target.value))}
                    />
                  </Form.Group>
                )}

                {selectedAlgorithm === 'decision_tree' && (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>🌳 Split Criterion</Form.Label>
                      <Form.Select 
                        value={splitCriterion} 
                        onChange={(e) => setSplitCriterion(e.target.value)}
                      >
                        <option value="entropy">Entropy</option>
                        <option value="gini">Gini Index</option>
                        <option value="gain_ratio">Gain Ratio</option>
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>🌿 Max Depth</Form.Label>
                      <Form.Control 
                        type="number" 
                        min="1" 
                        max="20" 
                        value={maxDepth} 
                        onChange={(e) => setMaxDepth(parseInt(e.target.value))}
                      />
                    </Form.Group>
                  </>
                )}
              </Form>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={8}>
          <Card className="card-custom mb-4">
            <Card.Header>
              <h5>🤖 Select Algorithm</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4}>
                  <Button 
                    variant={selectedAlgorithm === 'decision_tree' ? 'primary' : 'outline-primary'}
                    className="btn-custom w-100 mb-2"
                    onClick={() => handleAlgorithmSelect('decision_tree')}
                  >
                    🌳 Decision Tree
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant={selectedAlgorithm === 'knn' ? 'primary' : 'outline-primary'}
                    className="btn-custom w-100 mb-2"
                    onClick={() => handleAlgorithmSelect('knn')}
                  >
                    🔢 K-Nearest Neighbors
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant={selectedAlgorithm === 'naive_bayes' ? 'primary' : 'outline-primary'}
                    className="btn-custom w-100 mb-2"
                    onClick={() => handleAlgorithmSelect('naive_bayes')}
                  >
                    📊 Naive Bayes
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant={selectedAlgorithm === 'regression' ? 'primary' : 'outline-primary'}
                    className="btn-custom w-100 mb-2"
                    onClick={() => handleAlgorithmSelect('regression')}
                  >
                    📈 Linear Regression
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant={selectedAlgorithm === 'ann' ? 'primary' : 'outline-primary'}
                    className="btn-custom w-100 mb-2"
                    onClick={() => handleAlgorithmSelect('ann')}
                  >
                    🧠 Neural Network
                  </Button>
                </Col>
              </Row>
              
              {selectedAlgorithm && (
                <div className="text-center mt-3">
                  <Button 
                    variant="success" 
                    className="btn-custom"
                    onClick={handleClassification}
                    disabled={loading || !targetColumn || featureColumns.length === 0}
                  >
                    {loading ? '🔄 Training...' : '🚀 Start Classification'}
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          {loading && (
            <Card className="card-custom">
              <Card.Body>
                <h5>Training in progress...</h5>
                <ProgressBar animated now={100} className="progress-bar-custom" />
                <p className="text-muted mt-2">
                  Training {selectedAlgorithm.replace('_', ' ')} model...
                </p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* Results Modal */}
      <Modal 
        show={showResultsModal} 
        onHide={() => setShowResultsModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>📊 Classification Results</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {results && (
            <div>
              <h4>{results.algorithm}</h4>
              <Row>
                {Object.entries(results.metrics).map(([metric, value]) => (
                  <Col md={4} key={metric}>
                    <div className="metric-card">
                      <div className="metric-value">{value}</div>
                      <div className="metric-label">{metric.toUpperCase()}</div>
                    </div>
                  </Col>
                ))}
              </Row>
              
              <hr />
              
              <h5>Predictions vs Actual (First 20)</h5>
              <div className="table-container">
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Index</th>
                      <th>Actual</th>
                      <th>Predicted</th>
                      <th>Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.actual.slice(0, 20).map((actual, index) => (
                      <tr key={index}>
                        <td>{index}</td>
                        <td>{actual.toFixed(4)}</td>
                        <td>{results.predicted[index].toFixed(4)}</td>
                        <td>{(actual - results.predicted[index]).toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowResultsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Classification;
