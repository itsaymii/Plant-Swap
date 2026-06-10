from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Plant, TradeRequest, TradeMessage, CashoutRequest, Sale, AdminCommission, SubscriptionTier, Subscription, FeaturedListing, SubscriptionLog

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'gcash_number',
            'points',
            'level',
            'is_admin',
            'is_staff',
            'is_superuser',
        ]

    def get_is_admin(self, obj):
        return bool(getattr(obj, 'is_admin', False) or obj.is_staff or obj.is_superuser)


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'gcash_number']

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            gcash_number=validated_data.get('gcash_number', '')
        )


class PlantSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source='owner.username', read_only=True)
    active_sale = serializers.SerializerMethodField()

    class Meta:
        model = Plant
        fields = [
            'id', 'name', 'description', 'image_url', 'status', 'owner', 'owner_name',
            'created_at', 'active_sale'
        ]
        read_only_fields = ['owner', 'status']

    def get_active_sale(self, obj):
        from .models import Sale
        sale = Sale.objects.filter(plant=obj, status='pending').order_by('-created_at').first()
        if not sale:
            return None
        return SaleSerializer(sale).data


class TradeMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)

    class Meta:
        model = TradeMessage
        fields = ['id', 'sender', 'sender_name', 'message', 'created_at']
        read_only_fields = ['sender', 'created_at']


class TradeRequestSerializer(serializers.ModelSerializer):
    plant_name = serializers.CharField(source='plant.name', read_only=True)
    plant_image = serializers.CharField(source='plant.image_url', read_only=True)
    plant_owner = serializers.IntegerField(source='plant.owner.id', read_only=True)
    requester_name = serializers.CharField(source='requester.username', read_only=True)
    owner_name = serializers.CharField(source='plant.owner.username', read_only=True)
    offered_plant_name = serializers.CharField(source='offered_plant.name', read_only=True, allow_null=True)
    offered_plant_image = serializers.CharField(source='offered_plant.image_url', read_only=True, allow_null=True)
    messages = TradeMessageSerializer(many=True, read_only=True)
    message_count = serializers.SerializerMethodField()

    class Meta:
        model = TradeRequest
        fields = [
            'id', 'plant', 'plant_name', 'plant_image', 'plant_owner',
            'requester', 'requester_name', 'owner_name',
            'offered_plant', 'offered_plant_name', 'offered_plant_image',
            'status', 'created_at', 'updated_at',
            'messages', 'message_count'
        ]
        read_only_fields = ['requester', 'status', 'created_at', 'updated_at']

    def get_message_count(self, obj):
        return obj.messages.count()


class CashoutRequestSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = CashoutRequest
        fields = [
            'id', 'user', 'username', 'points_amount', 'cash_value',
            'gcash_number', 'status', 'admin_notes',
            'created_at', 'processed_at'
        ]
        read_only_fields = ['user', 'status', 'admin_notes', 'created_at', 'processed_at']

    def validate_points_amount(self, value):
        if value < 500:
            raise serializers.ValidationError("Minimum cashout is 500 points (₱5).")
        if value % 100 != 0:
            raise serializers.ValidationError("Points must be in multiples of 100.")
        return value

    def create(self, validated_data):
        user = self.context['request'].user
        points_amount = validated_data['points_amount']

        if user.points < points_amount:
            raise serializers.ValidationError(
                f"Insufficient points. You have {user.points} points but requesting {points_amount}."
            )

        cash_value = points_amount / 100

        user.points -= points_amount
        user.update_level()
        user.save()

        return CashoutRequest.objects.create(
            user=user,
            points_amount=points_amount,
            cash_value=cash_value,
            gcash_number=validated_data['gcash_number']
        )


# NEW: Sale Serializer
class SaleSerializer(serializers.ModelSerializer):
    plant_name = serializers.CharField(source='plant.name', read_only=True)
    plant_image = serializers.CharField(source='plant.image_url', read_only=True)
    seller_name = serializers.CharField(source='seller.username', read_only=True)
    buyer_name = serializers.CharField(source='buyer.username', read_only=True, allow_null=True)

    class Meta:
        model = Sale
        fields = [
            'id', 'plant', 'plant_name', 'plant_image', 'seller', 'seller_name',
            'buyer', 'buyer_name', 'price', 'status', 'created_at', 'completed_at'
        ]
        read_only_fields = ['seller', 'buyer', 'status', 'created_at', 'completed_at']


# NEW: Admin Commission Serializer
class AdminCommissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdminCommission
        fields = ['id', 'transaction_type', 'transaction_id', 'amount', 'created_at']
        read_only_fields = ['id', 'transaction_type', 'transaction_id', 'amount', 'created_at']


# NEW: Leaderboard User Serializer
class LeaderboardUserSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    points = serializers.IntegerField()
    level = serializers.CharField()
    completed_trades = serializers.IntegerField()
    rank = serializers.IntegerField()


# NEW: Subscription Tier Serializer
class SubscriptionTierSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionTier
        fields = [
            'id', 'tier', 'name', 'price', 'commission_rate',
            'monthly_bonus_points', 'active_listings', 'featured_listings_per_month',
            'featured_listing_duration_days', 'has_advanced_analytics', 'has_full_dashboard',
            'trade_insurance_limit', 'badge_emoji', 'priority_support', 'vip_support',
            'early_access', 'description'
        ]
        read_only_fields = fields


# NEW: Featured Listing Serializer
class FeaturedListingSerializer(serializers.ModelSerializer):
    plant_name = serializers.CharField(source='plant.name', read_only=True)
    plant_image = serializers.CharField(source='plant.image_url', read_only=True)

    class Meta:
        model = FeaturedListing
        fields = [
            'id', 'plant', 'plant_name', 'plant_image', 'status',
            'start_date', 'end_date', 'views_count', 'clicks_count'
        ]
        read_only_fields = ['id', 'start_date', 'views_count', 'clicks_count']


# NEW: Subscription Serializer
class SubscriptionSerializer(serializers.ModelSerializer):
    tier_details = SubscriptionTierSerializer(source='tier', read_only=True)
    is_active = serializers.SerializerMethodField()

    class Meta:
        model = Subscription
        fields = [
            'id', 'user', 'tier', 'tier_details', 'status', 'start_date', 'end_date',
            'renewal_date', 'auto_renew', 'featured_listings_used', 'is_active'
        ]
        read_only_fields = ['id', 'user', 'status', 'start_date', 'end_date', 'renewal_date']

    def get_is_active(self, obj):
        return obj.is_active()


# NEW: Subscription Log Serializer
class SubscriptionLogSerializer(serializers.ModelSerializer):
    previous_tier_name = serializers.CharField(source='previous_tier.name', read_only=True, allow_null=True)
    new_tier_name = serializers.CharField(source='new_tier.name', read_only=True, allow_null=True)

    class Meta:
        model = SubscriptionLog
        fields = [
            'id', 'user', 'action', 'previous_tier', 'previous_tier_name',
            'new_tier', 'new_tier_name', 'details', 'created_at'
        ]
        read_only_fields = fields