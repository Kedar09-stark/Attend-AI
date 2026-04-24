from django.urls import path
from .views import register_student, upload_face

urlpatterns = [
    path('register/', register_student, name='register_student'),
     path('upload-face/', upload_face),
]