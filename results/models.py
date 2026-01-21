from django.db import models
from academics.models import AcademicSession, Subject
from students.models import Enrollment

class Exam(models.Model):
    EXAM_TYPES = [
        ('CT', 'Class Test'),
        ('Mid', 'Mid-Term'),
        ('Final', 'Year Final'),
        ('PreTest', 'Pre-Test'),
        ('Test', 'Test (Selection)'),
    ]
    
    YEAR_CHOICES = [
        ('First Year', 'First Year'),
        ('Second Year', 'Second Year'),
    ]
    
    name = models.CharField(max_length=50, choices=EXAM_TYPES)
    session = models.ForeignKey(AcademicSession, on_delete=models.CASCADE)
    year = models.CharField(max_length=20, choices=YEAR_CHOICES)
    full_marks_override = models.PositiveIntegerField(null=True, blank=True, help_text="Override subject full marks if this exam is out of different marks")
    
    class Meta:
        unique_together = ('name', 'session', 'year')

    def __str__(self):
        return f"{self.get_name_display()} - {self.session.name} ({self.year})"

class Mark(models.Model):
    enrollment = models.ForeignKey(Enrollment, on_delete=models.CASCADE, related_name='marks')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE, related_name='marks')
    
    # Detailed Marks
    cq = models.DecimalField(max_digits=5, decimal_places=2, default=0, help_text="Creative Question")
    mcq = models.DecimalField(max_digits=5, decimal_places=2, default=0, help_text="Multiple Choice")
    practical = models.DecimalField(max_digits=5, decimal_places=2, default=0, help_text="Lab/Practical")
    
    marks_obtained = models.DecimalField(max_digits=5, decimal_places=2, default=0, editable=False)
    is_absent = models.BooleanField(default=False)
    
    class Meta:
        unique_together = ('enrollment', 'subject', 'exam')
        
    def save(self, *args, **kwargs):
        if self.is_absent:
            self.marks_obtained = 0
            self.cq = 0
            self.mcq = 0
            self.practical = 0
        else:
            self.marks_obtained = self.cq + self.mcq + self.practical
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.enrollment.student.name} - {self.subject.code}: {self.marks_obtained}"
