from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', views.login_view, name='login'),
    path('auth/admin/login/', views.admin_login_view, name='admin-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='refresh'),
    path('auth/user/', views.get_current_user, name='current-user'),

    path('admin/dashboard/', views.admin_dashboard_view, name='admin-dashboard'),
    path('admin/users/', views.AdminUserListView.as_view(), name='admin-users'),

    path('plants/', views.PlantListCreateView.as_view(), name='plant-list-create'),
    path('plants/<int:pk>/', views.plant_detail, name='plant-detail'),
    path('plants/<int:plant_id>/contact-owner/', views.contact_owner, name='contact-owner'),

    path('trades/', views.TradeRequestListCreateView.as_view(), name='trade-list-create'),
    path('trades/<int:pk>/', views.TradeRequestDetailView.as_view(), name='trade-detail'),
    path('trades/<int:trade_id>/messages/', views.TradeMessageListCreateView.as_view(), name='trade-messages'),

    path('sales/', views.SaleListCreateView.as_view(), name='sale-list-create'),
    path('sales/<int:pk>/', views.SaleDetailView.as_view(), name='sale-detail'),
    path('sales/<int:sale_id>/set-buyer/', views.set_sale_buyer, name='set-sale-buyer'),

    path('leaderboard/', views.leaderboard_view, name='leaderboard'),

    path('subscriptions/tiers/', views.SubscriptionTierListView.as_view(), name='subscription-tiers'),
    path('subscriptions/current/', views.get_user_subscription, name='current-subscription'),
    path('subscriptions/subscribe/', views.subscribe_to_tier, name='subscribe-tier'),
    path('subscriptions/claim-bonus/', views.claim_bonus_points, name='claim-bonus'),
    path('subscriptions/featured/', views.get_featured_listings, name='featured-listings'),
    path('plants/<int:plant_id>/feature/', views.feature_listing, name='feature-listing'),

    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('cashouts/', views.CashoutRequestListCreateView.as_view(), name='cashout-list-create'),
    path('admin/cashouts/<int:cashout_id>/approve/', views.approve_cashout_request, name='approve-cashout'),
    path('admin/cashouts/<int:cashout_id>/reject/', views.reject_cashout_request, name='reject-cashout'),
]