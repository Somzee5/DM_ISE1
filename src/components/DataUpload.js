import React, { useState, useRef } from 'react';
import { Card, Button, Table, Alert, ProgressBar, Row, Col, Badge } from 'react-bootstrap';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

const DataUpload = ({ onDataUpload }) => {
  const [data, setData] = useState(null);
  const [columns, setColumns] = useState([]);
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const fileInputRef = useRef();

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
    const file = event.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = async (file) => {
    setLoading(true);
    setError(null);
    setFileName(file.name);
    setFileType(file.type);

    try {
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        await processCSV(file);
      } else if (file.type.includes('spreadsheet') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        await processExcel(file);
      } else if (file.type === 'application/json' || file.name.endsWith('.json')) {
        await processJSON(file);
      } else {
        throw new Error('Unsupported file type. Please upload CSV, Excel, or JSON files.');
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const processCSV = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          throw new Error('Error parsing CSV file: ' + results.errors[0].message);
        }
        handleDataProcessed(results.data, results.meta.fields);
      },
      error: (error) => {
        throw new Error('Error parsing CSV file: ' + error.message);
      }
    });
  };

  const processExcel = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length === 0) {
          throw new Error('Excel file is empty or has no data');
        }

        const headers = jsonData[0];
        const rows = jsonData.slice(1).map(row => {
          const obj = {};
          headers.forEach((header, index) => {
            obj[header] = row[index] || '';
          });
          return obj;
        });

        handleDataProcessed(rows, headers);
      } catch (err) {
        throw new Error('Error parsing Excel file: ' + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const processJSON = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonData = JSON.parse(e.target.result);
        if (Array.isArray(jsonData) && jsonData.length > 0) {
          const headers = Object.keys(jsonData[0]);
          handleDataProcessed(jsonData, headers);
        } else {
          throw new Error('JSON file must contain an array of objects');
        }
      } catch (err) {
        throw new Error('Error parsing JSON file: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  const handleDataProcessed = (processedData, headers) => {
    setData(processedData);
    setColumns(headers);
    setTotalRows(processedData.length);
    setPreviewRows(processedData.slice(0, 10));
    setLoading(false);
  };

  const handleUpload = () => {
    if (data) {
      onDataUpload(data);
    }
  };

  const resetData = () => {
    setData(null);
    setColumns([]);
    setFileName('');
    setFileType('');
    setPreviewRows([]);
    setTotalRows(0);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      <h2 className="text-center mb-4">📁 Data Upload & Preview</h2>
      
      {!data && (
        <Card className="card-custom mb-4">
          <Card.Body>
            <div
              className="upload-area"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls,.json"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
              <h4>📤 Upload Your Dataset</h4>
              <p className="text-muted">
                Drag and drop your file here or click to browse
              </p>
              <p className="text-muted">
                Supported formats: CSV, Excel (.xlsx, .xls), JSON
              </p>
              <Button variant="outline-primary" className="btn-custom">
                Choose File
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {loading && (
        <Card className="card-custom mb-4">
          <Card.Body>
            <h5>Processing file...</h5>
            <ProgressBar animated now={100} className="progress-bar-custom" />
          </Card.Body>
        </Card>
      )}

      {error && (
        <Alert variant="danger" className="alert-custom">
          {error}
        </Alert>
      )}

      {data && (
        <>
          <Card className="card-custom mb-4">
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h5>📋 File Information</h5>
                  <p><strong>File Name:</strong> {fileName}</p>
                  <p><strong>File Type:</strong> {fileType}</p>
                  <p><strong>Total Rows:</strong> {totalRows.toLocaleString()}</p>
                  <p><strong>Total Columns:</strong> {columns.length}</p>
                </Col>
                <Col md={6}>
                  <h5>📊 Data Summary</h5>
                  <div className="d-flex flex-wrap gap-2">
                    {columns.map((col, index) => (
                      <Badge key={index} className="badge-custom">
                        {col}
                      </Badge>
                    ))}
                  </div>
                </Col>
              </Row>
              
              <div className="d-flex gap-2 mt-3">
                <Button 
                  variant="success" 
                  className="btn-custom"
                  onClick={handleUpload}
                >
                  ✅ Use This Dataset
                </Button>
                <Button 
                  variant="outline-secondary" 
                  className="btn-custom"
                  onClick={resetData}
                >
                  🔄 Upload Different File
                </Button>
              </div>
            </Card.Body>
          </Card>

          <Card className="card-custom">
            <Card.Header>
              <h5>👀 Data Preview (First 10 rows)</h5>
            </Card.Header>
            <Card.Body>
              <div className="table-container">
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      {columns.map((col, index) => (
                        <th key={index}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {columns.map((col, colIndex) => (
                          <td key={colIndex}>
                            {row[col] !== null && row[col] !== undefined 
                              ? String(row[col]).substring(0, 50) + (String(row[col]).length > 50 ? '...' : '')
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
        </>
      )}
    </div>
  );
};

export default DataUpload;
