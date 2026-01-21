from django.contrib import admin
from .models import Student, Enrollment

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ('roll_number', 'name', 'gender', 'parents_phone')
    search_fields = ('name', 'roll_number')

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'student_name', 'session', 'group', 'year', 'get_roll_number', 'get_subjects')
    list_filter = ('session', 'group', 'year')
    search_fields = ('student__name', 'student__roll_number')

    def get_roll_number(self, obj):
        return obj.student.roll_number
    get_roll_number.short_description = 'Roll Number'

    def student_name(self, obj):
        return obj.student.name
    
    def get_subjects(self, obj):
        return ", ".join([s.name for s in obj.subjects.all()])
    get_subjects.short_description = 'Subjects'
