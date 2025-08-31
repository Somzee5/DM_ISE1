# 🚀 Data Mining Tool - Comprehensive Web Application

A full-stack web application for data mining, preprocessing, classification, and visualization built with React frontend and Django backend.

## ✨ Features

### 📊 Data Upload & Management
- Support for CSV, Excel (XLSX), and JSON files
- File validation and preview
- Dataset metadata storage

### ⚙️ Data Preprocessing
- **Statistical Analysis**: Mean, median, mode, standard deviation, quartiles
- **Data Cleaning**: Missing value handling, duplicate removal, outlier detection
- **Normalization**: Min-Max, Z-Score, Decimal Scaling
- **Discretization**: Binning with customizable bin counts
- **Statistical Tests**: Chi-square test for categorical variables
- **Correlation Analysis**: Pearson correlation coefficients

### 🎯 Classification & Machine Learning
- **Decision Trees**: Entropy, Gini Index, Gain Ratio split criteria
- **K-Nearest Neighbors (K-NN)**: Configurable K values
- **Naive Bayes**: Gaussian Naive Bayes classifier
- **Linear Regression**: Standard linear regression
- **Neural Networks**: Multi-layer perceptron (MLP)
- **Model Evaluation**: Accuracy, MSE, RMSE, R², classification reports

### 📈 Data Visualization
- **Histograms**: Distribution analysis
- **Scatter Plots**: Correlation visualization
- **Line Charts**: Time series and trend analysis
- **Bar Charts**: Categorical data representation
- **Correlation Heatmaps**: Feature relationship visualization
- **Distribution Plots**: Normal distribution curves
- **Box Plots**: Outlier and quartile analysis

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern UI framework
- **Bootstrap 5** - Responsive design components
- **Chart.js** - Interactive charts and graphs
- **PapaParse** - CSV parsing
- **XLSX** - Excel file handling

### Backend
- **Django 4.2** - Python web framework
- **Django REST Framework** - API development
- **SQLite** - Lightweight database
- **scikit-learn** - Machine learning algorithms
- **pandas** - Data manipulation
- **numpy** - Numerical computing
- **matplotlib** - Plotting and visualization
- **seaborn** - Statistical data visualization

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Python 3.8+
- pip (Python package manager)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd data-mining-tool
```

### 2. Frontend Setup
```bash
# Install dependencies
npm install

# Start development server
npm start
```

The React app will run on `http://localhost:3000`

### 3. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start Django server
python manage.py runserver
```

The Django backend will run on `http://localhost:8000`

### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/
- Admin Panel: http://localhost:8000/admin/

## 📁 Project Structure

```
data-mining-tool/
├── src/                          # React frontend source
│   ├── components/               # React components
│   │   ├── DataUpload.js        # File upload component
│   │   ├── DataPreprocessing.js # Preprocessing tools
│   │   ├── Classification.js    # ML algorithms
│   │   └── Visualization.js     # Charts and graphs
│   ├── App.js                   # Main app component
│   └── index.js                 # Entry point
├── backend/                      # Django backend
│   ├── api/                     # API application
│   │   ├── models.py           # Database models
│   │   ├── views.py            # API endpoints
│   │   ├── serializers.py      # Data serialization
│   │   └── urls.py             # URL routing
│   ├── data_mining_tool/       # Django project
│   │   ├── settings.py         # Project settings
│   │   ├── urls.py             # Main URL config
│   │   └── wsgi.py             # WSGI configuration
│   ├── manage.py               # Django management
│   └── requirements.txt        # Python dependencies
├── public/                      # Static files
├── package.json                 # Node.js dependencies
└── README.md                    # This file
```

## 🔧 API Endpoints

### Dataset Management
- `POST /api/upload/` - Upload dataset file
- `GET /api/datasets/` - List all datasets
- `GET /api/datasets/{id}/` - Get dataset details

### Data Processing
- `POST /api/preprocessing/` - Perform preprocessing operations
- `POST /api/classification/` - Run classification algorithms
- `POST /api/visualization/` - Generate charts and graphs

### Results
- `GET /api/results/` - List all analysis results
- `GET /api/results/{id}/` - Get specific result details

## 📊 Usage Examples

### 1. Upload a Dataset
1. Navigate to the Data Upload tab
2. Select a CSV, Excel, or JSON file
3. Provide optional name and description
4. Click "Upload Dataset"

### 2. Preprocess Data
1. Go to Data Preprocessing tab
2. Select preprocessing operations:
   - Data cleaning
   - Normalization (Min-Max, Z-Score)
   - Discretization
   - Statistical analysis
3. Click "Apply All Changes"

### 3. Run Classification
1. Navigate to Classification tab
2. Select target and feature columns
3. Choose algorithm (Decision Tree, K-NN, Naive Bayes, etc.)
4. Configure parameters
5. Click "Start Classification"

### 4. Create Visualizations
1. Go to Visualization tab
2. Select chart type (Histogram, Scatter, Line, etc.)
3. Choose X and Y axis columns
4. Generate and export charts

## 🎯 Supported File Formats

### Input Formats
- **CSV**: Comma-separated values
- **Excel**: .xlsx and .xls files
- **JSON**: JavaScript Object Notation

### Data Requirements
- Numeric columns for statistical analysis
- Categorical columns for classification
- Minimum 10 rows recommended
- Maximum file size: 10MB

## 🔍 Algorithm Details

### Decision Trees
- **Entropy**: Information gain based splitting
- **Gini Index**: Impurity-based splitting
- **Gain Ratio**: Normalized information gain

### K-Nearest Neighbors
- Euclidean distance calculation
- Configurable K values (1-10)
- Majority voting for classification

### Naive Bayes
- Gaussian distribution assumption
- Feature independence assumption
- Probability-based classification

### Neural Networks
- Single hidden layer perceptron
- Configurable hidden layer sizes
- Backpropagation learning

## 🚨 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill process using port 3000
   npx kill-port 3000
   
   # Kill process using port 8000
   npx kill-port 8000
   ```

2. **Python Dependencies**
   ```bash
   # Upgrade pip
   python -m pip install --upgrade pip
   
   # Install with specific versions
   pip install -r requirements.txt --force-reinstall
   ```

3. **Database Issues**
   ```bash
   # Reset database
   python manage.py flush
   python manage.py migrate
   ```

4. **Node Modules Issues**
   ```bash
   # Clear npm cache
   npm cache clean --force
   
   # Remove node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

## 📈 Performance Tips

- Use smaller datasets for testing (< 1000 rows)
- Limit feature columns for classification (< 20 features)
- Use appropriate chart types for data size
- Enable browser caching for large datasets

## 🔒 Security Considerations

- File upload validation
- CORS configuration for development
- Input sanitization
- SQL injection prevention (Django ORM)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- UCI Machine Learning Repository for sample datasets
- scikit-learn team for ML algorithms
- Chart.js for visualization capabilities
- Django and React communities

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation
3. Create an issue on GitHub
4. Contact the development team

---

**Happy Data Mining! 🎉**
