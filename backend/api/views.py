from rest_framework import status
from rest_framework.decorators import api_view, parser_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.linear_model import LinearRegression
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score, mean_squared_error, r2_score, classification_report
from sklearn.feature_selection import chi2
import json
import io
import base64
import matplotlib.pyplot as plt
import seaborn as sns
from .models import Dataset, AnalysisResult, DataProcessingTask
from .serializers import (
    DatasetSerializer, AnalysisResultSerializer, DataProcessingTaskSerializer,
    FileUploadSerializer, PreprocessingSerializer, ClassificationSerializer, VisualizationSerializer
)


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_dataset(request):
    """Handle dataset file uploads"""
    try:
        serializer = FileUploadSerializer(data=request.data)
        if serializer.is_valid():
            file = request.FILES['file']
            name = serializer.validated_data.get('name', file.name)
            description = serializer.validated_data.get('description', '')
            
            # Determine file type
            file_extension = file.name.split('.')[-1].lower()
            if file_extension == 'csv':
                file_type = 'csv'
                df = pd.read_csv(file)
            elif file_extension in ['xlsx', 'xls']:
                file_type = 'xlsx'
                df = pd.read_excel(file)
            elif file_extension == 'json':
                file_type = 'json'
                df = pd.read_json(file)
            else:
                return Response(
                    {'error': 'Unsupported file type. Please upload CSV, Excel, or JSON files.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Create dataset record
            dataset = Dataset.objects.create(
                name=name,
                description=description,
                file=file,
                file_type=file_type,
                columns=list(df.columns),
                row_count=len(df)
            )
            
            # Save dataset info to database
            dataset.save()
            
            return Response({
                'message': 'Dataset uploaded successfully',
                'dataset_id': dataset.id,
                'columns': dataset.columns,
                'row_count': dataset.row_count
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    except Exception as e:
        return Response(
            {'error': f'Error uploading dataset: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_datasets(request):
    """Get list of all datasets"""
    try:
        datasets = Dataset.objects.all()
        serializer = DatasetSerializer(datasets, many=True)
        return Response(serializer.data)
    except Exception as e:
        return Response(
            {'error': f'Error retrieving datasets: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_dataset(request, dataset_id):
    """Get specific dataset details and preview"""
    try:
        dataset = get_object_or_404(Dataset, id=dataset_id)
        
        # Read the dataset file
        if dataset.file_type == 'csv':
            df = pd.read_csv(dataset.file.path)
        elif dataset.file_type == 'xlsx':
            df = pd.read_excel(dataset.file.path)
        elif dataset.file_type == 'json':
            df = pd.read_json(dataset.file.path)
        
        # Get preview data (first 10 rows)
        preview_data = df.head(10).to_dict('records')
        
        return Response({
            'dataset': DatasetSerializer(dataset).data,
            'preview': preview_data,
            'data_types': df.dtypes.to_dict()
        })
    
    except Exception as e:
        return Response(
            {'error': f'Error retrieving dataset: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def data_preprocessing(request):
    """Handle data preprocessing operations"""
    try:
        serializer = PreprocessingSerializer(data=request.data)
        if serializer.is_valid():
            dataset_id = serializer.validated_data['dataset_id']
            operations = serializer.validated_data['operations']
            
            dataset = get_object_or_404(Dataset, id=dataset_id)
            
            # Read dataset
            if dataset.file_type == 'csv':
                df = pd.read_csv(dataset.file.path)
            elif dataset.file_type == 'xlsx':
                df = pd.read_excel(dataset.file.path)
            elif dataset.file_type == 'json':
                df = pd.read_json(dataset.file.path)
            
            original_shape = df.shape
            results = {}
            
            for operation in operations:
                op_type = operation.get('type')
                
                if op_type == 'cleaning':
                    # Remove missing values
                    df_cleaned = df.dropna()
                    results['cleaning'] = {
                        'rows_removed': original_shape[0] - len(df_cleaned),
                        'final_rows': len(df_cleaned)
                    }
                    df = df_cleaned
                
                elif op_type == 'normalization':
                    method = operation.get('method', 'minmax')
                    columns = operation.get('columns', [])
                    
                    if not columns:
                        # Auto-detect numeric columns
                        columns = df.select_dtypes(include=[np.number]).columns.tolist()
                    
                    if method == 'minmax':
                        scaler = MinMaxScaler()
                        df[columns] = scaler.fit_transform(df[columns])
                    elif method == 'zscore':
                        scaler = StandardScaler()
                        df[columns] = scaler.fit_transform(df[columns])
                    
                    results['normalization'] = {
                        'method': method,
                        'columns': columns
                    }
                
                elif op_type == 'discretization':
                    column = operation.get('column')
                    bins = operation.get('bins', 5)
                    
                    if column in df.columns:
                        df[f'{column}_binned'] = pd.cut(df[column], bins=bins, labels=False)
                        results['discretization'] = {
                            'column': column,
                            'bins': bins
                        }
                
                elif op_type == 'correlation':
                    numeric_cols = df.select_dtypes(include=[np.number]).columns
                    corr_matrix = df[numeric_cols].corr().to_dict()
                    results['correlation'] = corr_matrix
                
                elif op_type == 'chi_square':
                    categorical_cols = df.select_dtypes(include=['object']).columns
                    if len(categorical_cols) >= 2:
                        # Perform chi-square test on first two categorical columns
                        contingency_table = pd.crosstab(df[categorical_cols[0]], df[categorical_cols[1]])
                        chi2_stat, p_value, dof, expected = chi2(contingency_table.values)
                        results['chi_square'] = {
                            'statistic': float(chi2_stat),
                            'p_value': float(p_value),
                            'degrees_of_freedom': int(dof)
                        }
            
            # Save processed data
            processed_file_path = f'processed_{dataset.file.name}'
            if dataset.file_type == 'csv':
                df.to_csv(processed_file_path, index=False)
            elif dataset.file_type == 'xlsx':
                df.to_excel(processed_file_path, index=False)
            elif dataset.file_type == 'json':
                df.to_json(processed_file_path, orient='records')
            
            # Create analysis result
            analysis_result = AnalysisResult.objects.create(
                dataset=dataset,
                analysis_type='preprocessing',
                parameters={'operations': operations},
                results=results
            )
            
            return Response({
                'message': 'Preprocessing completed successfully',
                'results': results,
                'analysis_id': analysis_result.id,
                'processed_data_preview': df.head(10).to_dict('records')
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    except Exception as e:
        return Response(
            {'error': f'Error in preprocessing: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def classification(request):
    """Handle classification tasks"""
    try:
        serializer = ClassificationSerializer(data=request.data)
        if serializer.is_valid():
            dataset_id = serializer.validated_data['dataset_id']
            algorithm = serializer.validated_data['algorithm']
            target_column = serializer.validated_data['target_column']
            feature_columns = serializer.validated_data['feature_columns']
            parameters = serializer.validated_data.get('parameters', {})
            
            dataset = get_object_or_404(Dataset, id=dataset_id)
            
            # Read dataset
            if dataset.file_type == 'csv':
                df = pd.read_csv(dataset.file.path)
            elif dataset.file_type == 'xlsx':
                df = pd.read_excel(dataset.file.path)
            elif dataset.file_type == 'json':
                df = pd.read_json(dataset.file.path)
            
            # Prepare data
            X = df[feature_columns].values
            y = df[target_column].values
            
            # Handle missing values
            X = pd.DataFrame(X).fillna(0).values
            y = pd.Series(y).fillna(0).values
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Train model
            if algorithm == 'decision_tree':
                model = DecisionTreeClassifier(
                    max_depth=parameters.get('max_depth', 5),
                    random_state=42
                )
            elif algorithm == 'knn':
                model = KNeighborsClassifier(
                    n_neighbors=parameters.get('n_neighbors', 3)
                )
            elif algorithm == 'naive_bayes':
                model = GaussianNB()
            elif algorithm == 'linear_regression':
                model = LinearRegression()
            elif algorithm == 'neural_network':
                model = MLPClassifier(
                    hidden_layer_sizes=(100, 50),
                    max_iter=500,
                    random_state=42
                )
            else:
                return Response(
                    {'error': f'Unsupported algorithm: {algorithm}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Train and predict
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            # Calculate metrics
            if algorithm == 'linear_regression':
                mse = mean_squared_error(y_test, y_pred)
                r2 = r2_score(y_test, y_pred)
                metrics = {
                    'mse': float(mse),
                    'rmse': float(np.sqrt(mse)),
                    'r2': float(r2)
                }
            else:
                accuracy = accuracy_score(y_test, y_pred)
                metrics = {
                    'accuracy': float(accuracy),
                    'classification_report': classification_report(y_test, y_pred, output_dict=True)
                }
            
            # Create analysis result
            analysis_result = AnalysisResult.objects.create(
                dataset=dataset,
                analysis_type='classification',
                algorithm=algorithm,
                parameters={'features': feature_columns, 'target': target_column, **parameters},
                results=metrics
            )
            
            return Response({
                'message': f'{algorithm} classification completed successfully',
                'metrics': metrics,
                'analysis_id': analysis_result.id
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    except Exception as e:
        return Response(
            {'error': f'Error in classification: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def visualization(request):
    """Handle visualization requests"""
    try:
        serializer = VisualizationSerializer(data=request.data)
        if serializer.is_valid():
            dataset_id = serializer.validated_data['dataset_id']
            chart_type = serializer.validated_data['chart_type']
            x_column = serializer.validated_data['x_column']
            y_column = serializer.validated_data.get('y_column')
            parameters = serializer.validated_data.get('parameters', {})
            
            dataset = get_object_or_404(Dataset, id=dataset_id)
            
            # Read dataset
            if dataset.file_type == 'csv':
                df = pd.read_csv(dataset.file.path)
            elif dataset.file_type == 'xlsx':
                df = pd.read_excel(dataset.file.path)
            elif dataset.file_type == 'json':
                df = pd.read_json(dataset.file.path)
            
            # Generate chart
            plt.figure(figsize=(10, 6))
            
            if chart_type == 'histogram':
                plt.hist(df[x_column].dropna(), bins=parameters.get('bins', 20), alpha=0.7)
                plt.xlabel(x_column)
                plt.ylabel('Frequency')
                plt.title(f'Histogram of {x_column}')
            
            elif chart_type == 'scatter':
                plt.scatter(df[x_column], df[y_column], alpha=0.6)
                plt.xlabel(x_column)
                plt.ylabel(y_column)
                plt.title(f'Scatter Plot: {y_column} vs {x_column}')
            
            elif chart_type == 'line':
                plt.plot(df[x_column], df[y_column])
                plt.xlabel(x_column)
                plt.ylabel(y_column)
                plt.title(f'Line Chart: {y_column} over {x_column}')
            
            elif chart_type == 'bar':
                df[x_column].value_counts().plot(kind='bar')
                plt.xlabel(x_column)
                plt.ylabel('Count')
                plt.title(f'Bar Chart: {x_column}')
                plt.xticks(rotation=45)
            
            elif chart_type == 'correlation':
                numeric_cols = df.select_dtypes(include=[np.number]).columns
                corr_matrix = df[numeric_cols].corr()
                sns.heatmap(corr_matrix, annot=True, cmap='coolwarm', center=0)
                plt.title('Correlation Heatmap')
            
            # Save chart to base64 string
            buffer = io.BytesIO()
            plt.savefig(buffer, format='png', bbox_inches='tight')
            buffer.seek(0)
            chart_data = base64.b64encode(buffer.getvalue()).decode()
            plt.close()
            
            # Create analysis result
            analysis_result = AnalysisResult.objects.create(
                dataset=dataset,
                analysis_type='visualization',
                algorithm=chart_type,
                parameters={'x_column': x_column, 'y_column': y_column, **parameters},
                results={'chart_data': chart_data}
            )
            
            return Response({
                'message': f'{chart_type} visualization generated successfully',
                'chart_data': chart_data,
                'analysis_id': analysis_result.id
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    except Exception as e:
        return Response(
            {'error': f'Error in visualization: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_analysis_results(request):
    """Get all analysis results"""
    try:
        results = AnalysisResult.objects.all()
        serializer = AnalysisResultSerializer(results, many=True)
        return Response(serializer.data)
    except Exception as e:
        return Response(
            {'error': f'Error retrieving analysis results: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_analysis_result(request, result_id):
    """Get specific analysis result"""
    try:
        result = get_object_or_404(AnalysisResult, id=result_id)
        serializer = AnalysisResultSerializer(result)
        return Response(serializer.data)
    except Exception as e:
        return Response(
            {'error': f'Error retrieving analysis result: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
