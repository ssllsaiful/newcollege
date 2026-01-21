from django.contrib import admin
from .models import Exam, Mark

@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):
    list_display = ('name', 'session', 'year')
    list_filter = ('session', 'year')

@admin.register(Mark)
class MarkAdmin(admin.ModelAdmin):
    list_display = ('enrollment', 'subject', 'exam', 'cq', 'mcq', 'practical', 'marks_obtained', 'is_absent')
    list_filter = ('exam', 'subject', 'is_absent')
    search_fields = ('enrollment__student__name', 'enrollment__roll_number')
