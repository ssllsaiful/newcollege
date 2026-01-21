from rest_framework import serializers
from .models import Student, Enrollment
from academics.models import Subject
from academics.serializers import AcademicSessionSerializer, StudentGroupSerializer, SubjectSerializer

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ['roll_number', 'name', 'date_of_birth', 'gender', 'address', 'parents_phone']

class EnrollmentSerializer(serializers.ModelSerializer):
    student = StudentSerializer(read_only=True)
    student_id = serializers.PrimaryKeyRelatedField(queryset=Student.objects.all(), source='student', write_only=True)
    
    # Nested serializers for read representation
    session_details = AcademicSessionSerializer(source='session', read_only=True)
    group_details = StudentGroupSerializer(source='group', read_only=True)
    subjects = serializers.PrimaryKeyRelatedField(many=True, queryset=Subject.objects.all(), required=False)
    subject_details = SubjectSerializer(source='subjects', many=True, read_only=True)

    class Meta:
        model = Enrollment
        fields = '__all__'
