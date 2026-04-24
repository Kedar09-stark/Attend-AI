from django.urls import path
from .views import mark_attendance, attendance_list, dashboard_summary, reports_summary

urlpatterns = [
    path("", attendance_list, name='attendance_list'),
    path("mark/", mark_attendance, name='mark_attendance'),
    path("dashboard/", dashboard_summary, name='dashboard_summary'),
    path("reports/", reports_summary, name='reports_summary'),
]