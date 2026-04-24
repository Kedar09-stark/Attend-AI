from django.db import models

class Student(models.Model):

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    student_id = models.CharField(max_length=50, unique=True)
    email = models.EmailField()
    department = models.CharField(max_length=100)
    year = models.IntegerField()

    face_image = models.ImageField(upload_to='students/', null=True, blank=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"