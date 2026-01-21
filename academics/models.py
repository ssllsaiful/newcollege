from django.db import models

class AcademicSession(models.Model):
    name = models.CharField(max_length=20, unique=True, help_text="e.g. 2024-2025")
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=False)

    def __str__(self):
        return self.name

class StudentGroup(models.Model):
    SCIENCE = 'Science'
    HUMANITIES = 'Humanities'
    BUSINESS = 'Business Studies'
    
    GROUP_CHOICES = [
        (SCIENCE, 'Science'),
        (HUMANITIES, 'Humanities'),
        (BUSINESS, 'Business Studies'),
    ]
    
    name = models.CharField(max_length=50, choices=GROUP_CHOICES, unique=True)
    
    def __str__(self):
        return self.name

class Subject(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    full_marks = models.PositiveIntegerField(default=100)
    pass_marks = models.PositiveIntegerField(default=33)
    is_compulsory = models.BooleanField(default=False, help_text="If True, this subject is for all groups (e.g. Bangla, English)")
    
    # If not compulsory, it belongs to a specific group
    group = models.ForeignKey(StudentGroup, on_delete=models.CASCADE, null=True, blank=True, related_name='subjects')
    
    def __str__(self):
        if self.group:
            return f"{self.name} ({self.group.name})"
        return f"{self.name} (Compulsory)"
