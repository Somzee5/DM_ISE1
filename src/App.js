import React, { useState } from 'react';
import { Container, Row, Col, Navbar, Nav, Alert } from 'react-bootstrap';
import DataUpload from './components/DataUpload';
import DataPreprocessing from './components/DataPreprocessing';
import Classification from './components/Classification';
import Visualization from './components/Visualization';
import './App.css';

function App() {
  const [currentTab, setCurrentTab] = useState('upload');
  const [data, setData] = useState(null);
  const [processedData, setProcessedData] = useState(null);
  const [alert, setAlert] = useState(null);

  const showAlert = (message, type = 'info') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleDataUpload = (uploadedData) => {
    setData(uploadedData);
    setProcessedData(uploadedData);
    showAlert('Data uploaded successfully!', 'success');
    setCurrentTab('preprocessing');
  };

  const handleDataProcessed = (processed) => {
    setProcessedData(processed);
    showAlert('Data preprocessing completed!', 'success');
  };

  const renderTabContent = () => {
    switch (currentTab) {
      case 'upload':
        return <DataUpload onDataUpload={handleDataUpload} />;
      case 'preprocessing':
        return data ? (
          <DataPreprocessing 
            data={data} 
            onDataProcessed={handleDataProcessed}
            showAlert={showAlert}
          />
        ) : (
          <div className="text-center p-5">
            <h4>Please upload data first</h4>
          </div>
        );
      case 'classification':
        return processedData ? (
          <Classification 
            data={processedData}
            showAlert={showAlert}
          />
        ) : (
          <div className="text-center p-5">
            <h4>Please preprocess data first</h4>
          </div>
        );
      case 'visualization':
        return processedData ? (
          <Visualization 
            data={processedData}
            showAlert={showAlert}
          />
        ) : (
          <div className="text-center p-5">
            <h4>Please preprocess data first</h4>
          </div>
        );
      default:
        return <DataUpload onDataUpload={handleDataUpload} />;
    }
  };

  return (
    <div className="app-container">
      <Navbar expand="lg" className="navbar-custom">
        <Container>
          <Navbar.Brand className="navbar-brand text-white">
            🔬 Data Mining Tool
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              <Nav.Link 
                className={`text-white ${currentTab === 'upload' ? 'fw-bold' : ''}`}
                onClick={() => setCurrentTab('upload')}
              >
                📁 Data Upload
              </Nav.Link>
              <Nav.Link 
                className={`text-white ${currentTab === 'preprocessing' ? 'fw-bold' : ''}`}
                onClick={() => setCurrentTab('preprocessing')}
                disabled={!data}
              >
                ⚙️ Preprocessing
              </Nav.Link>
              <Nav.Link 
                className={`text-white ${currentTab === 'classification' ? 'fw-bold' : ''}`}
                onClick={() => setCurrentTab('classification')}
                disabled={!processedData}
              >
                🎯 Classification
              </Nav.Link>
              <Nav.Link 
                className={`text-white ${currentTab === 'visualization' ? 'fw-bold' : ''}`}
                onClick={() => setCurrentTab('visualization')}
                disabled={!processedData}
              >
                📊 Visualization
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container fluid>
        <Row>
          <Col>
            <div className="main-content">
              {alert && (
                <Alert 
                  variant={alert.type} 
                  className="alert-custom"
                  onClose={() => setAlert(null)}
                  dismissible
                >
                  {alert.message}
                </Alert>
              )}
              
              {renderTabContent()}
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default App;
