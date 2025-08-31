from django.contrib import admin
from .models import Dataset, AnalysisResult, DataProcessingTask


@admin.register(Dataset)
class DatasetAdmin(admin.ModelAdmin):
    list_display = ('name', 'file_type', 'row_count', 'uploaded_at', 'user')
    list_filter = ('file_type', 'uploaded_at')
    search_fields = ('name', 'description')
    readonly_fields = ('uploaded_at', 'columns', 'row_count')


@admin.register(AnalysisResult)
class AnalysisResultAdmin(admin.ModelAdmin):
    list_display = ('dataset', 'analysis_type', 'algorithm', 'created_at', 'user')
    list_filter = ('analysis_type', 'analysis_type', 'created_at')
    search_fields = ('dataset__name', 'algorithm')
    readonly_fields = ('created_at',)


@admin.register(DataProcessingTask)
class DataProcessingTaskAdmin(admin.ModelAdmin):
    list_display = ('dataset', 'task_type', 'status', 'created_at', 'completed_at', 'user')
    list_filter = ('task_type', 'status', 'created_at')
    search_fields = ('dataset__name', 'task_type')
    readonly_fields = ('created_at', 'completed_at')
