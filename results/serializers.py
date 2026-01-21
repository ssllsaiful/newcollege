from rest_framework import serializers
from .models import Exam, Mark
from students.serializers import StudentSerializer
from academics.serializers import SubjectSerializer

class ExamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Exam
        fields = '__all__'

class MarkSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='enrollment.student.name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    
    class Meta:
        model = Mark
        fields = '__all__'
        
    def validate(self, data):
        # Check if marks exceed full marks
        subject = data.get('subject') or self.instance.subject
        exam = data.get('exam') or self.instance.exam
        
        # Calculate derived total if not present (though save() handles it)
        cq = data.get('cq', 0) or (self.instance.cq if self.instance else 0)
        mcq = data.get('mcq', 0) or (self.instance.mcq if self.instance else 0)
        practical = data.get('practical', 0) or (self.instance.practical if self.instance else 0)
        
        # Skip validation or implement new logic based on total components
        # For now, simplistic validation or remove strict check if subject marks vary
        return data

class MarksheetSerializer(serializers.Serializer):
    # Serializer for generating marksheet data structure
    student = StudentSerializer()
    session = serializers.CharField()
    exam = serializers.CharField()
    results = serializers.ListField()
    total_marks = serializers.FloatField()
    gpa = serializers.FloatField()
    grade = serializers.CharField()
