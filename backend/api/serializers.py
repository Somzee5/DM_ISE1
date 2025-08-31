from rest_framework import serializers
from .models import Dataset, AnalysisResult, DataProcessingTask


class DatasetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dataset
        fields = '__all__'
        read_only_fields = ('uploaded_at', 'user')


class AnalysisResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalysisResult
        fields = '__all__'
        read_only_fields = ('created_at', 'user')


class DataProcessingTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = DataProcessingTask
        fields = '__all__'
        read_only_fields = ('created_at', 'completed_at', 'user')


class FileUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    name = serializers.CharField(max_length=255, required=False)
    description = serializers.CharField(required=False)


class PreprocessingSerializer(serializers.Serializer):
    dataset_id = serializers.IntegerField()
    operations = serializers.ListField(
        child=serializers.DictField()
    )


class ClassificationSerializer(serializers.Serializer):
    dataset_id = serializers.IntegerField()
    algorithm = serializers.CharField()
    target_column = serializers.CharField()
    feature_columns = serializers.ListField(
        child=serializers.CharField()
    )
    parameters = serializers.DictField(required=False)


class VisualizationSerializer(serializers.Serializer):
    dataset_id = serializers.IntegerField()
    chart_type = serializers.CharField()
    x_column = serializers.CharField()
    y_column = serializers.CharField(required=False)
    parameters = serializers.DictField(required=False)
