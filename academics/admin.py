from django.contrib import admin
from .models import AcademicSession, StudentGroup, Subject

@admin.register(AcademicSession)
class AcademicSessionAdmin(admin.ModelAdmin):
    list_display = ('name', 'start_date', 'end_date', 'is_active')

@admin.register(StudentGroup)
class StudentGroupAdmin(admin.ModelAdmin):
    list_display = ('name',)

@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'full_marks', 'pass_marks', 'is_compulsory', 'group')
    list_filter = ('is_compulsory', 'group')
