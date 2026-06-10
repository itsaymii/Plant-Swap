from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
    gcash_number = models.CharField(max_length=15, blank=True, null=True)
    points = models.IntegerField(default=0)
    level = models.CharField(max_length=20, default="Seedling 🌱")
    is_admin = models.BooleanField(default=False)
    # Subscription fields
    current_subscription_tier = models.CharField(max_length=20, default='free')  # Cached tier name for quick access

    def __str__(self):
        return self.username

    def get_active_subscription(self):
        """Get user's active subscription"""
        try:
            return self.subscription if self.subscription.is_active() else None
        except Subscription.DoesNotExist:
            return None

    def get_commission_rate(self):
        """Get user's commission rate based on subscription tier"""
        subscription = self.get_active_subscription()
        if subscription and subscription.tier:
            return float(subscription.tier.commission_rate)
        return 0.05  # Default 5% for free tier

    def can_list_plant(self):
        """Check if user can list a new plant based on subscription"""
        subscription = self.get_active_subscription()
        if not subscription or not subscription.tier:
            max_listings = 5  # Free tier
        else:
            max_listings = subscription.tier.active_listings
        
        active_count = self.plants.filter(status='available').count()
        return active_count < max_listings

    def can_feature_listing(self):
        """Check if user can feature a plant this month"""
        subscription = self.get_active_subscription()
        if not subscription or not subscription.tier:
            return False  # Free tier cannot feature
        
        if subscription.tier.featured_listings_per_month == 0:
            return False
        
        # Check if counter has been reset this month
        from django.utils import timezone
        
        today = timezone.now()
        month_start = today.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        if subscription.featured_listings_reset_date is None or subscription.featured_listings_reset_date < month_start:
            subscription.featured_listings_used = 0
            subscription.featured_listings_reset_date = month_start
            subscription.save()
        
        return subscription.featured_listings_used < subscription.tier.featured_listings_per_month

    def update_level(self):
        if self.points >= 2000:
            self.level = "Plant Guru"
        elif self.points >= 500:
            self.level = "Plant Master"
        elif self.points >= 100:
            self.level = "Plantito/Plantita"
        else:
            self.level = "Seedling"
        self.save()

class Plant(models.Model):
    STATUS_CHOICES = [('available', 'Available'), ('traded', 'Traded'), ('sold', 'Sold')]
    
    name = models.CharField(max_length=100)
    description = models.TextField()
    image_url = models.URLField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    owner = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='plants')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class TradeRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
        ('completed', 'Completed')
    ]
    
    plant = models.ForeignKey(Plant, on_delete=models.CASCADE, related_name='trade_requests')
    requester = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='sent_requests')
    offered_plant = models.ForeignKey(
        Plant,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='offered_in_trades'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.requester.username} wants {self.plant.name}"

class TradeMessage(models.Model):
    trade = models.ForeignKey(TradeRequest, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender.username}: {self.message[:50]}"

# NEW: Cashout Request Model
class CashoutRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected')
    ]
    
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='cashout_requests')
    points_amount = models.IntegerField()  # Points to be deducted
    cash_value = models.DecimalField(max_digits=10, decimal_places=2)  # ₱ value
    gcash_number = models.CharField(max_length=15)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    admin_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - ₱{self.cash_value} ({self.status})"


# NEW: Sale Model (for selling plants for cash)
class Sale(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled')
    ]
    
    plant = models.ForeignKey(Plant, on_delete=models.CASCADE, related_name='sales')
    seller = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='sales_made')
    buyer = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='sales_purchased', null=True, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)  # ₱ value
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.seller.username} selling {self.plant.name} for ₱{self.price}"


# NEW: Admin Commission Model (to track commissions from transactions)
class AdminCommission(models.Model):
    TRANSACTION_TYPE_CHOICES = [
        ('trade', 'Trade'),
        ('sale', 'Sale')
    ]
    
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPE_CHOICES)
    transaction_id = models.IntegerField()  # ID of TradeRequest or Sale
    amount = models.DecimalField(max_digits=10, decimal_places=2)  # ₱ value (5% commission)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Commission: ₱{self.amount} from {self.transaction_type} #{self.transaction_id}"


# NEW: Subscription Tier Model
class SubscriptionTier(models.Model):
    TIER_CHOICES = [
        ('free', 'Free'),
        ('seedling', '₱59 Seedling'),
        ('plantito', '₱99 Plantito'),
        ('master', '₱199 Plant Master'),
    ]

    tier = models.CharField(max_length=20, choices=TIER_CHOICES, unique=True)
    name = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2)  # Monthly price
    commission_rate = models.DecimalField(max_digits=5, decimal_places=4)  # e.g., 0.05 for 5%
    monthly_bonus_points = models.IntegerField(default=0)
    active_listings = models.IntegerField(default=5)  # Max plants user can list
    featured_listings_per_month = models.IntegerField(default=0)  # How many featured listings
    featured_listing_duration_days = models.IntegerField(default=0)  # Duration of featured listing
    has_advanced_analytics = models.BooleanField(default=False)
    has_full_dashboard = models.BooleanField(default=False)
    trade_insurance_limit = models.DecimalField(max_digits=10, decimal_places=2, default=0)  # Max coverage
    badge_emoji = models.CharField(max_length=10, blank=True, null=True)  # e.g., 🌱, 🪴, 👑
    priority_support = models.BooleanField(default=False)
    vip_support = models.BooleanField(default=False)
    early_access = models.BooleanField(default=False)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['price']

    def __str__(self):
        return f"{self.name} (₱{self.price}/month)"


# NEW: User Subscription Model
class Subscription(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('cancelled', 'Cancelled'),
        ('expired', 'Expired'),
    ]

    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='subscription')
    tier = models.ForeignKey(SubscriptionTier, on_delete=models.SET_NULL, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='inactive')
    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField(blank=True, null=True)
    renewal_date = models.DateTimeField(blank=True, null=True)
    auto_renew = models.BooleanField(default=True)
    featured_listings_used = models.IntegerField(default=0)  # Counter for featured listings this month
    featured_listings_reset_date = models.DateTimeField(blank=True, null=True)  # When counter resets
    bonus_points_claimed_this_month = models.BooleanField(default=False)
    bonus_points_claim_date = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-start_date']

    def __str__(self):
        return f"{self.user.username} - {self.tier.name if self.tier else 'No Tier'} ({self.status})"

    def is_active(self):
        from django.utils import timezone
        return self.status == 'active' and (self.end_date is None or self.end_date > timezone.now())


# NEW: Featured Listing Model
class FeaturedListing(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('expired', 'Expired'),
    ]

    plant = models.ForeignKey(Plant, on_delete=models.CASCADE, related_name='featured_listings')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='featured_listings')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField()  # When featured listing expires
    featured_position = models.IntegerField(default=0)  # Rank in featured section
    views_count = models.IntegerField(default=0)
    clicks_count = models.IntegerField(default=0)

    class Meta:
        ordering = ['-start_date']

    def __str__(self):
        return f"{self.plant.name} - Featured"


# NEW: Subscription Log (for tracking changes and audit)
class SubscriptionLog(models.Model):
    ACTION_CHOICES = [
        ('upgrade', 'Upgrade'),
        ('downgrade', 'Downgrade'),
        ('renewal', 'Renewal'),
        ('cancellation', 'Cancellation'),
        ('bonus_claimed', 'Bonus Claimed'),
        ('featured_used', 'Featured Used'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='subscription_logs')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    previous_tier = models.ForeignKey(SubscriptionTier, on_delete=models.SET_NULL, null=True, blank=True, related_name='logs_from')
    new_tier = models.ForeignKey(SubscriptionTier, on_delete=models.SET_NULL, null=True, blank=True, related_name='logs_to')
    details = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.action} on {self.created_at.date()}"