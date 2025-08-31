# 🚀 Quick Start Guide - Data Mining Tool

## ⚡ Get Running in 5 Minutes!

### 1. Install Dependencies

#### Frontend (React)
```bash
npm install
```

#### Backend (Django)
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 2. Start the Application

#### Option A: Use Startup Scripts
- **Windows**: Double-click `start.bat`
- **macOS/Linux**: Run `./start.sh`

#### Option B: Manual Start
```bash
# Terminal 1 - Backend
cd backend
python manage.py migrate
python manage.py runserver

# Terminal 2 - Frontend
npm start
```

### 3. Test the Application

1. **Open Browser**: http://localhost:3000
2. **Upload Sample Data**: Use `sample_data/iris_sample.csv`
3. **Test Features**:
   - Data Upload & Preview
   - Statistical Analysis
   - Data Cleaning
   - Classification (try K-NN with species as target)
   - Visualization (create histograms and scatter plots)

### 4. Sample Workflow

1. **Upload Dataset**: Upload `iris_sample.csv`
2. **Preprocessing**: 
   - Click "Data Cleaning"
   - Apply "Min-Max Normalization"
3. **Classification**:
   - Select "species" as target
   - Choose "petal_length", "petal_width" as features
   - Run "K-NN" algorithm
4. **Visualization**:
   - Create scatter plot of petal_length vs petal_width
   - Generate correlation heatmap

### 5. Troubleshooting

#### Common Issues
- **Port 3000/8000 in use**: Kill processes or change ports
- **Python errors**: Ensure virtual environment is activated
- **Node errors**: Clear cache with `npm cache clean --force`

#### Quick Fixes
```bash
# Kill ports
npx kill-port 3000 8000

# Reset Django
cd backend
python manage.py flush
python manage.py migrate

# Reset React
rm -rf node_modules package-lock.json
npm install
```

### 6. What You Can Do

✅ **Upload**: CSV, Excel, JSON files  
✅ **Analyze**: Statistics, correlations, distributions  
✅ **Clean**: Remove missing values, outliers, duplicates  
✅ **Transform**: Normalize, discretize, scale data  
✅ **Classify**: Decision Trees, K-NN, Naive Bayes, Neural Networks  
✅ **Visualize**: Histograms, scatter plots, heatmaps, box plots  
✅ **Export**: Charts as PNG, processed data as CSV  

### 7. Next Steps

- Try different datasets from UCI Repository
- Experiment with algorithm parameters
- Create custom preprocessing pipelines
- Build ensemble models
- Deploy to production

---

**🎯 Ready to mine some data? Start with the iris dataset and explore!**
