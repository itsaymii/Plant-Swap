from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='refresh'),
    path('auth/user/', views.get_current_user, name='current_user'),  # <-- ADD THIS LINE
    
    # Plants
    path('plants/', views.PlantListCreateView.as_view(), name='plant-list-create'),
]