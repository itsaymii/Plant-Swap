from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils import timezone
from .models import CustomUser, Plant, TradeRequest, TradeMessage, CashoutRequest

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'gcash_number', 'points', 'level', 'is_staff']
    list_filter = ['level', 'is_staff', 'is_active']
    search_fields = ['username', 'email', 'gcash_number']
    
    fieldsets = UserAdmin.fieldsets + (
        ('PlantSwap Info', {'fields': ('gcash_number', 'points', 'level')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('PlantSwap Info', {'fields': ('gcash_number', 'points', 'level')}),
    )
    
    # Manual points adjustment actions
    actions = ['add_50_points', 'add_100_points', 'add_200_points', 'reset_points']
    
    def add_50_points(self, request, queryset):
        for user in queryset:
            user.points += 50
            user.update_level()
        self.message_user(request, f"Added 50 points to {queryset.count()} users.")
    add_50_points.short_description = "➕ Add 50 Points"
    
    def add_100_points(self, request, queryset):
        for user in queryset:
            user.points += 100
            user.update_level()
        self.message_user(request, f"Added 100 points to {queryset.count()} users.")
    add_100_points.short_description = "➕ Add 100 Points"
    
    def add_200_points(self, request, queryset):
        for user in queryset:
            user.points += 200
            user.update_level()
        self.message_user(request, f"Added 200 points to {queryset.count()} users.")
    add_200_points.short_description = "➕ Add 200 Points"
    
    def reset_points(self, request, queryset):
        for user in queryset:
            user.points = 0
            user.update_level()
        self.message_user(request, f"Reset points for {queryset.count()} users.")
    reset_points.short_description = "🔄 Reset Points to 0"

@admin.register(Plant)
class PlantAdmin(admin.ModelAdmin):
    list_display = ['name', 'owner', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['name', 'owner__username']

@admin.register(TradeRequest)
class TradeRequestAdmin(admin.ModelAdmin):
    list_display = ['plant', 'requester', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['plant__name', 'requester__username']
    
    actions = ['mark_as_completed_and_award_points']
    
    def mark_as_completed_and_award_points(self, request, queryset):
        for trade in queryset:
            if trade.status == 'accepted':
                trade.requester.points += 50
                trade.requester.update_level()
                trade.plant.owner.points += 50
                trade.plant.owner.update_level()
                trade.status = 'completed'
                trade.save()
        self.message_user(request, f"{queryset.count()} trades completed. +50 points awarded!")
    mark_as_completed_and_award_points.short_description = "🤝 Mark Completed & Award +50 Points"

@admin.register(TradeMessage)
class TradeMessageAdmin(admin.ModelAdmin):
    list_display = ['trade', 'sender', 'message', 'created_at']
    list_filter = ['created_at']
    search_fields = ['sender__username', 'message']

# NEW: Cashout Admin with Approval Workflow
@admin.register(CashoutRequest)
class CashoutRequestAdmin(admin.ModelAdmin):
    list_display = ['user', 'cash_value', 'points_amount', 'gcash_number', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['user__username', 'gcash_number']
    readonly_fields = ['user', 'points_amount', 'cash_value', 'gcash_number', 'created_at']
    
    actions = ['approve_cashouts', 'reject_cashouts']
    
    def approve_cashouts(self, request, queryset):
        approved_count = 0
        for cashout in queryset.filter(status='pending'):
            cashout.status = 'approved'
            cashout.processed_at = timezone.now()
            cashout.save()
            approved_count += 1
        self.message_user(
            request, 
            f"✅ {approved_count} cashout(s) approved! Please send the GCash manually."
        )
    approve_cashouts.short_description = "✅ Approve Selected Cashouts"
    
    def reject_cashouts(self, request, queryset):
        rejected_count = 0
        for cashout in queryset.filter(status='pending'):
            # Refund points back to user
            cashout.user.points += cashout.points_amount
            cashout.user.update_level()
            
            cashout.status = 'rejected'
            cashout.processed_at = timezone.now()
            cashout.save()
            rejected_count += 1
        self.message_user(
            request, 
            f"❌ {rejected_count} cashout(s) rejected. Points refunded to users."
        )
    reject_cashouts.short_description = "❌ Reject & Refund Points"
    
    fieldsets = (
        ('Request Details', {
            'fields': ('user', 'points_amount', 'cash_value', 'gcash_number')
        }),
        ('Status', {
            'fields': ('status', 'admin_notes', 'created_at', 'processed_at')
        }),
    )