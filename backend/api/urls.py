from django.urls import path
from . import views

urlpatterns = [
    # Dataset management
    path('upload/', views.upload_dataset, name='upload_dataset'),
    path('datasets/', views.get_datasets, name='get_datasets'),
    path('datasets/<int:dataset_id>/', views.get_dataset, name='get_dataset'),
    
    # Data processing
    path('preprocessing/', views.data_preprocessing, name='data_preprocessing'),
    path('classification/', views.classification, name='classification'),
    path('visualization/', views.visualization, name='visualization'),
    
    # Analysis results
    path('results/', views.get_analysis_results, name='get_analysis_results'),
    path('results/<int:result_id>/', views.get_analysis_result, name='get_analysis_result'),
]
