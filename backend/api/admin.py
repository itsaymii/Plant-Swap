from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Plant, TradeRequest

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'gcash_number', 'points', 'level', 'is_staff', 'date_joined']
    list_filter = ['level', 'is_staff', 'is_active', 'date_joined']
    search_fields = ['username', 'email', 'gcash_number']
    ordering = ['-date_joined']
    
    # Add gcash_number, points, at level sa user creation/edit form
    fieldsets = UserAdmin.fieldsets + (
        ('PlantSwap Info', {'fields': ('gcash_number', 'points', 'level')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('PlantSwap Info', {'fields': ('gcash_number', 'points', 'level')}),
    )

@admin.register(Plant)
class PlantAdmin(admin.ModelAdmin):
    list_display = ['name', 'owner', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['name', 'description', 'owner__username']
    readonly_fields = ['created_at']
    
    fieldsets = (
        ('Plant Details', {
            'fields': ('name', 'description', 'image_url', 'status')
        }),
        ('Ownership', {
            'fields': ('owner',)
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )

@admin.register(TradeRequest)
class TradeRequestAdmin(admin.ModelAdmin):
    list_display = ['plant', 'requester', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['plant__name', 'requester__username']
    readonly_fields = ['created_at']
    
    # Quick actions para sa MVP manual points management
    actions = ['mark_as_accepted', 'mark_as_rejected']
    
    def mark_as_accepted(self, request, queryset):
        queryset.update(status='accepted')
        # MVP Hack: Auto-add 50 points sa requester at plant owner
        for trade in queryset:
            trade.requester.points += 50
            trade.requester.save()
            trade.plant.owner.points += 50
            trade.plant.owner.save()
        self.message_user(request, f"{queryset.count()} trades marked as accepted. Points awarded!")
    mark_as_accepted.short_description = "Mark selected as Accepted & Award Points"
    
    def mark_as_rejected(self, request, queryset):
        queryset.update(status='rejected')
    mark_as_rejected.short_description = "Mark selected as Rejected"