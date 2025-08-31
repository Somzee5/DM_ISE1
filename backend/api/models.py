from django.db import models
from django.contrib.auth.models import User
import json


class Dataset(models.Model):
    """Model for storing uploaded datasets"""
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to='datasets/')
    file_type = models.CharField(max_length=10)  # csv, xlsx, json
    columns = models.JSONField(default=list)
    row_count = models.IntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    
    def __str__(self):
        return f"{self.name} ({self.file_type})"
    
    class Meta:
        ordering = ['-uploaded_at']


class AnalysisResult(models.Model):
    """Model for storing analysis results"""
    ANALYSIS_TYPES = [
        ('preprocessing', 'Data Preprocessing'),
        ('classification', 'Classification'),
        ('visualization', 'Visualization'),
    ]
    
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE)
    analysis_type = models.CharField(max_length=20, choices=ANALYSIS_TYPES)
    algorithm = models.CharField(max_length=100, blank=True)
    parameters = models.JSONField(default=dict)
    results = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    
    def __str__(self):
        return f"{self.analysis_type} - {self.dataset.name}"
    
    class Meta:
        ordering = ['-created_at']


class DataProcessingTask(models.Model):
    """Model for storing data processing tasks"""
    TASK_STATUS = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE)
    task_type = models.CharField(max_length=50)
    status = models.CharField(max_length=20, choices=TASK_STATUS, default='pending')
    parameters = models.JSONField(default=dict)
    result = models.JSONField(default=dict)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    
    def __str__(self):
        return f"{self.task_type} - {self.dataset.name} ({self.status})"
    
    class Meta:
        ordering = ['-created_at']
