from rest_framework import generics, status, serializers
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import get_user_model, authenticate
from django.shortcuts import get_object_or_404
from django.db.models import Q, Sum, Count
from django.utils import timezone
from decimal import Decimal

from .models import (
    Plant, TradeRequest, TradeMessage, CashoutRequest, Sale, AdminCommission,
    SubscriptionTier, Subscription, FeaturedListing, SubscriptionLog
)
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    PlantSerializer,
    TradeRequestSerializer,
    TradeMessageSerializer,
    CashoutRequestSerializer,
    SaleSerializer,
    AdminCommissionSerializer,
    LeaderboardUserSerializer,
    SubscriptionTierSerializer,
    SubscriptionSerializer,
    FeaturedListingSerializer,
    SubscriptionLogSerializer,
)

User = get_user_model()

POINTS_PER_TRADE = 50
ADMIN_COMMISSION_PERCENT = Decimal('0.05')  # 5% default for free tier


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)

        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    email_or_username = request.data.get('email') or request.data.get('username')
    password = request.data.get('password')

    if not email_or_username or not password:
        return Response(
            {'detail': 'Please provide email/username and password.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user_obj = User.objects.get(email=email_or_username)
        username = user_obj.username
    except User.DoesNotExist:
        username = email_or_username

    user = authenticate(username=username, password=password)

    if user is None:
        return Response(
            {'detail': 'Invalid credentials.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    refresh = RefreshToken.for_user(user)

    return Response({
        'user': UserSerializer(user).data,
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def admin_login_view(request):
    email_or_username = request.data.get('email') or request.data.get('username')
    password = request.data.get('password')

    if not email_or_username or not password:
        return Response(
            {'detail': 'Please provide email/username and password.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user_obj = User.objects.get(email=email_or_username)
        username = user_obj.username
    except User.DoesNotExist:
        username = email_or_username

    user = authenticate(username=username, password=password)

    if user is None:
        return Response(
            {'detail': 'Invalid credentials.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    is_admin_user = bool(
        getattr(user, 'is_admin', False) or user.is_staff or user.is_superuser
    )

    if not is_admin_user:
        return Response(
            {'detail': 'Access denied. Admin privileges required.'},
            status=status.HTTP_403_FORBIDDEN
        )

    refresh = RefreshToken.for_user(user)

    return Response({
        'user': UserSerializer(user).data,
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    return Response(UserSerializer(request.user).data)


class PlantListCreateView(generics.ListCreateAPIView):
    serializer_class = PlantSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Plant.objects.filter(status='available').order_by('-created_at')
        if self.request.query_params.get('mine') == 'true':
            queryset = queryset.filter(owner=self.request.user)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        plant = serializer.save(owner=user)
        sell_price = self.request.data.get('sell_price')

        if sell_price is not None and sell_price != '':
            try:
                price_value = Decimal(str(sell_price))
                if price_value > 0:
                    Sale.objects.create(plant=plant, seller=user, price=price_value)
            except Exception:
                pass

        user.points += 10
        user.update_level()
        user.save()
        return plant


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def plant_detail(request, pk):
    plant = get_object_or_404(Plant, pk=pk)
    return Response(PlantSerializer(plant).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def contact_owner(request, plant_id):
    plant = get_object_or_404(Plant, pk=plant_id)

    if plant.owner == request.user:
        return Response(
            {'detail': 'You cannot contact yourself.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if plant.status != 'available':
        return Response(
            {'detail': 'This plant is no longer available.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    offered_id = request.data.get('offered_plant')
    offered_plant = None
    if offered_id:
        offered_plant = get_object_or_404(Plant, id=offered_id)
        if offered_plant.owner != request.user:
            return Response(
                {'detail': 'Offered plant must belong to you.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if offered_plant.status != 'available':
            return Response(
                {'detail': 'The offered plant must be available.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if offered_plant == plant:
            return Response(
                {'detail': 'You cannot offer the same plant that you are requesting.'},
                status=status.HTTP_400_BAD_REQUEST
            )

    trade_request = TradeRequest.objects.filter(
        plant=plant,
        requester=request.user,
        status='pending'
    ).first()

    if trade_request:
        return Response(TradeRequestSerializer(trade_request).data)

    trade_request = TradeRequest.objects.create(
        plant=plant,
        requester=request.user,
        offered_plant=offered_plant
    )
    return Response(TradeRequestSerializer(trade_request).data, status=status.HTTP_201_CREATED)


class TradeRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = TradeRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return TradeRequest.objects.filter(
            Q(requester=user) | Q(plant__owner=user)
        ).select_related('plant', 'requester', 'plant__owner').order_by('-created_at')

    def perform_create(self, serializer):
        plant_id = self.request.data.get('plant')
        offered_id = self.request.data.get('offered_plant')
        plant = get_object_or_404(Plant, id=plant_id)

        if plant.status != 'available':
            raise serializers.ValidationError("This plant is no longer available.")

        if plant.owner == self.request.user:
            raise serializers.ValidationError("You cannot trade your own plant.")

        if not offered_id:
            raise serializers.ValidationError("You must offer one of your own plants for trade.")

        offered_plant = get_object_or_404(Plant, id=offered_id)
        if offered_plant.owner != self.request.user:
            raise serializers.ValidationError("Offered plant must belong to you.")

        if offered_plant.status != 'available':
            raise serializers.ValidationError("The offered plant must be available.")

        if offered_plant == plant:
            raise serializers.ValidationError("You cannot offer the same plant that you're requesting.")

        existing_request = TradeRequest.objects.filter(
            plant=plant,
            requester=self.request.user,
            status='pending'
        ).first()

        if existing_request:
            raise serializers.ValidationError("You already have a pending request for this plant.")

        serializer.save(requester=self.request.user, offered_plant=offered_plant)


class TradeRequestDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = TradeRequestSerializer
    permission_classes = [IsAuthenticated]
    queryset = TradeRequest.objects.all()

    def update(self, request, *args, **kwargs):
        trade = self.get_object()
        new_status = request.data.get('status')

        if trade.plant.owner != request.user:
            return Response(
                {'detail': 'Only the plant owner can update the trade status.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if new_status not in ['accepted', 'rejected', 'completed']:
            return Response(
                {'detail': 'Invalid status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        old_status = trade.status
        trade.status = new_status
        trade.save()

        if new_status == 'accepted' and old_status != 'accepted':
            trade.plant.status = 'traded'
            trade.plant.save()
        
        # Award points when trade is completed
        if new_status == 'completed' and old_status != 'completed':
            # Award points to both users
            trade.requester.points += POINTS_PER_TRADE
            trade.requester.update_level()
            trade.requester.save()

            trade.plant.owner.points += POINTS_PER_TRADE
            trade.plant.owner.update_level()
            trade.plant.owner.save()

        return Response(self.get_serializer(trade).data)


class TradeMessageListCreateView(generics.ListCreateAPIView):
    serializer_class = TradeMessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        trade_id = self.kwargs['trade_id']
        trade = get_object_or_404(TradeRequest, id=trade_id)

        if trade.requester != self.request.user and trade.plant.owner != self.request.user:
            return TradeMessage.objects.none()

        return TradeMessage.objects.filter(trade=trade).order_by('created_at')

    def perform_create(self, serializer):
        trade_id = self.kwargs['trade_id']
        trade = get_object_or_404(TradeRequest, id=trade_id)

        if trade.requester != self.request.user and trade.plant.owner != self.request.user:
            raise serializers.ValidationError("You are not authorized to send messages in this trade.")

        serializer.save(trade=trade, sender=self.request.user)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_view(request):
    user = request.user

    total_trades_sent = TradeRequest.objects.filter(requester=user).count()
    total_trades_received = TradeRequest.objects.filter(plant__owner=user).count()

    completed_trades = TradeRequest.objects.filter(
        Q(requester=user) | Q(plant__owner=user),
        status='completed'
    ).count()

    total_plants_listed = Plant.objects.filter(owner=user).count()
    active_plants = Plant.objects.filter(owner=user, status='available').count()

    total_cashed_out = CashoutRequest.objects.filter(
        user=user,
        status='approved'
    ).aggregate(total=Sum('cash_value'))['total'] or 0

    pending_cashouts = CashoutRequest.objects.filter(
        user=user,
        status='pending'
    ).count()

    recent_trades = TradeRequest.objects.filter(
        Q(requester=user) | Q(plant__owner=user)
    ).select_related('plant', 'requester', 'plant__owner').order_by('-updated_at')[:5]

    points = user.points

    if points < 100:
        next_level = "Plantito/Plantita"
        next_threshold = 100
        current_threshold = 0
    elif points < 500:
        next_level = "Plant Master 🌳"
        next_threshold = 500
        current_threshold = 100
    elif points < 2000:
        next_level = "Plant Guru 🌺"
        next_threshold = 2000
        current_threshold = 500
    else:
        next_level = "Max Level Reached!"
        next_threshold = points
        current_threshold = 2000

    progress_percentage = (
        min(100, ((points - current_threshold) / (next_threshold - current_threshold)) * 100)
        if next_threshold > current_threshold else 100
    )

    return Response({
        'user': UserSerializer(user).data,
        'stats': {
            'total_trades_sent': total_trades_sent,
            'total_trades_received': total_trades_received,
            'completed_trades': completed_trades,
            'total_plants_listed': total_plants_listed,
            'active_plants': active_plants,
            'total_cashed_out': float(total_cashed_out),
            'pending_cashouts': pending_cashouts,
        },
        'level_progress': {
            'current_level': user.level,
            'next_level': next_level,
            'progress_percentage': round(progress_percentage, 1),
            'points_to_next': max(0, next_threshold - points),
        },
        'recent_trades': TradeRequestSerializer(recent_trades, many=True).data,
    })


class CashoutRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = CashoutRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CashoutRequest.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def approve_cashout_request(request, cashout_id):
    user = request.user
    is_admin_user = bool(
        getattr(user, 'is_admin', False) or user.is_staff or user.is_superuser
    )

    if not is_admin_user:
        return Response(
            {'detail': 'Admin privileges required.'},
            status=status.HTTP_403_FORBIDDEN
        )

    cashout = get_object_or_404(CashoutRequest, id=cashout_id)

    if cashout.status != 'pending':
        return Response(
            {'detail': 'Only pending cashouts can be approved.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    cashout.status = 'approved'
    cashout.processed_at = timezone.now()
    cashout.admin_notes = request.data.get('admin_notes', '')
    cashout.save()

    return Response(CashoutRequestSerializer(cashout).data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def reject_cashout_request(request, cashout_id):
    user = request.user
    is_admin_user = bool(
        getattr(user, 'is_admin', False) or user.is_staff or user.is_superuser
    )

    if not is_admin_user:
        return Response(
            {'detail': 'Admin privileges required.'},
            status=status.HTTP_403_FORBIDDEN
        )

    cashout = get_object_or_404(CashoutRequest, id=cashout_id)

    if cashout.status != 'pending':
        return Response(
            {'detail': 'Only pending cashouts can be rejected.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    cashout.status = 'rejected'
    cashout.processed_at = timezone.now()
    cashout.admin_notes = request.data.get('admin_notes', '')
    cashout.user.points += cashout.points_amount
    cashout.user.update_level()
    cashout.user.save()
    cashout.save()

    return Response(CashoutRequestSerializer(cashout).data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_dashboard_view(request):
    """
    ADMIN DASHBOARD - Platform Management Only
    Focus: Users, Transactions, Commissions, System Health
    NO subscription stuff (that's user-side)
    """
    user = request.user
    is_admin_user = bool(
        getattr(user, 'is_admin', False) or user.is_staff or user.is_superuser
    )

    if not is_admin_user:
        return Response(
            {'detail': 'Access denied. Admin privileges required.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # ========================================
    # 1. USER MANAGEMENT METRICS
    # ========================================
    total_users = User.objects.count()
    active_users = User.objects.filter(is_active=True).count()
    new_users_this_month = User.objects.filter(
        date_joined__gte=timezone.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    ).count()
    
    # User distribution by level
    user_levels = {}
    for user_obj in User.objects.values('level').annotate(count=Count('id')):
        user_levels[user_obj['level']] = user_obj['count']

    # ========================================
    # 2. PLANT INVENTORY METRICS
    # ========================================
    total_plants = Plant.objects.count()
    active_plants = Plant.objects.filter(status='available').count()
    traded_plants = Plant.objects.filter(status='traded').count()

    # ========================================
    # 3. TRADE TRANSACTION METRICS
    # ========================================
    total_trades = TradeRequest.objects.count()
    pending_trades = TradeRequest.objects.filter(status='pending').count()
    accepted_trades = TradeRequest.objects.filter(status='accepted').count()
    completed_trades = TradeRequest.objects.filter(status='completed').count()
    rejected_trades = TradeRequest.objects.filter(status='rejected').count()

    # Trade success rate
    trade_success_rate = (
        (completed_trades / total_trades * 100) if total_trades > 0 else 0
    )

    # ========================================
    # 4. SALE TRANSACTION METRICS
    # ========================================
    total_sales = Sale.objects.count()
    completed_sales = Sale.objects.filter(status='completed').count()
    pending_sales = Sale.objects.filter(status='pending').count()
    cancelled_sales = Sale.objects.filter(status='cancelled').count()
    
    # Total sales revenue
    total_sales_revenue = Sale.objects.filter(
        status='completed'
    ).aggregate(total=Sum('price'))['total'] or 0

    # ========================================
    # 5. COMMISSION REVENUE (ADMIN EARNINGS)
    # ========================================
    total_commission = AdminCommission.objects.aggregate(total=Sum('amount'))['total'] or 0
    trade_commission = AdminCommission.objects.filter(transaction_type='trade').aggregate(total=Sum('amount'))['total'] or 0
    sale_commission = AdminCommission.objects.filter(transaction_type='sale').aggregate(total=Sum('amount'))['total'] or 0
    
    # Commission this month
    month_start = timezone.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    commission_this_month = AdminCommission.objects.filter(
        created_at__gte=month_start
    ).aggregate(total=Sum('amount'))['total'] or 0

    # ========================================
    # 6. CASHOUT MANAGEMENT
    # ========================================
    total_cashouts = CashoutRequest.objects.count()
    pending_cashouts = CashoutRequest.objects.filter(status='pending').count()
    approved_cashouts = CashoutRequest.objects.filter(status='approved').count()
    rejected_cashouts = CashoutRequest.objects.filter(status='rejected').count()
    
    # Total cashout value (approved only)
    total_cashout_value = CashoutRequest.objects.filter(
        status='approved'
    ).aggregate(total=Sum('cash_value'))['total'] or 0

    # ========================================
    # 7. POINTS ECONOMY
    # ========================================
    total_points_in_circulation = User.objects.aggregate(total=Sum('points'))['total'] or 0
    avg_points_per_user = (
        total_points_in_circulation / total_users if total_users > 0 else 0
    )

    # ========================================
    # 8. RECENT ACTIVITY FEEDS (For Admin Oversight)
    # ========================================
    recent_users = User.objects.order_by('-date_joined')[:10]
    top_users = User.objects.order_by('-points')[:10]
    recent_cashouts = CashoutRequest.objects.select_related('user').order_by('-created_at')[:10]
    recent_commissions = AdminCommission.objects.order_by('-created_at')[:10]
    recent_trades = TradeRequest.objects.select_related(
        'plant', 'requester', 'plant__owner'
    ).order_by('-created_at')[:10]

    return Response({
        'platform_stats': {
            'users': {
                'total': total_users,
                'active': active_users,
                'new_this_month': new_users_this_month,
                'by_level': user_levels,
            },
            'inventory': {
                'total_plants': total_plants,
                'active_plants': active_plants,
                'traded_plants': traded_plants,
            },
            'trades': {
                'total': total_trades,
                'pending': pending_trades,
                'accepted': accepted_trades,
                'completed': completed_trades,
                'rejected': rejected_trades,
                'success_rate': round(trade_success_rate, 2),
            },
            'sales': {
                'total': total_sales,
                'completed': completed_sales,
                'pending': pending_sales,
                'cancelled': cancelled_sales,
                'total_revenue': float(total_sales_revenue),
            },
        },
        'financial_metrics': {
            'commissions': {
                'total_earned': float(total_commission),
                'this_month': float(commission_this_month),
                'from_trades': float(trade_commission),
                'from_sales': float(sale_commission),
            },
            'cashouts': {
                'total_requests': total_cashouts,
                'pending': pending_cashouts,
                'approved': approved_cashouts,
                'rejected': rejected_cashouts,
                'total_value': float(total_cashout_value),
            },
        },
        'points_economy': {
            'total_in_circulation': total_points_in_circulation,
            'average_per_user': round(avg_points_per_user, 2),
        },
        'top_users': [
            {
                'id': top_user.id,
                'username': top_user.username,
                'points': top_user.points,
                'level': top_user.level,
                'cashout_value': float(top_user.points) / 100,
            }
            for top_user in top_users
        ],
        'recent_activity': {
            'users': UserSerializer(recent_users, many=True).data,
            'cashouts': CashoutRequestSerializer(recent_cashouts, many=True).data,
            'commissions': AdminCommissionSerializer(recent_commissions, many=True).data,
            'trades': TradeRequestSerializer(recent_trades, many=True).data,
        }
    })

class AdminUserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        is_admin_user = bool(
            getattr(user, 'is_admin', False) or user.is_staff or user.is_superuser
        )

        if not is_admin_user:
            return User.objects.none()

        return User.objects.all().order_by('-date_joined')


# NEW: Sale List Create View (for selling plants for cash)
class SaleListCreateView(generics.ListCreateAPIView):
    serializer_class = SaleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Sale.objects.filter(
            Q(seller=user) | Q(buyer=user)
        ).select_related('plant', 'seller', 'buyer').order_by('-created_at')

    def perform_create(self, serializer):
        plant_id = self.request.data.get('plant')
        price = self.request.data.get('price')
        plant = get_object_or_404(Plant, id=plant_id)

        if plant.status != 'available':
            raise serializers.ValidationError("This plant is no longer available.")

        if plant.owner != self.request.user:
            raise serializers.ValidationError("You can only sell your own plant.")

        serializer.save(seller=self.request.user)


# NEW: Sale Detail View (to complete sales)
class SaleDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = SaleSerializer
    permission_classes = [IsAuthenticated]
    queryset = Sale.objects.all()

    def update(self, request, *args, **kwargs):
        sale = self.get_object()
        new_status = request.data.get('status')

        # Only buyer can complete the sale
        if new_status == 'completed' and sale.buyer != request.user:
            return Response(
                {'detail': 'Only the buyer can complete the sale.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Only seller can cancel the sale
        if new_status == 'cancelled' and sale.seller != request.user:
            return Response(
                {'detail': 'Only the seller can cancel the sale.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if new_status not in ['completed', 'cancelled']:
            return Response(
                {'detail': 'Invalid status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        old_status = sale.status
        sale.status = new_status
        
        if new_status == 'completed' and old_status != 'completed':
            sale.completed_at = timezone.now()
            
            # Mark plant as traded
            sale.plant.status = 'traded'
            sale.plant.save()
            
            # Award points to seller
            sale.seller.points += POINTS_PER_TRADE
            sale.seller.update_level()
            sale.seller.save()
            
            # Record admin commission using seller's tier rate
            seller_commission_rate = Decimal(str(sale.seller.get_commission_rate()))
            commission_amount = sale.price * seller_commission_rate
            AdminCommission.objects.create(
                transaction_type='sale',
                transaction_id=sale.id,
                amount=commission_amount
            )
            
            # Log the transaction
            if hasattr(sale.seller, 'subscription'):
                SubscriptionLog.objects.create(
                    user=sale.seller,
                    action='sale_completed',
                    new_tier=sale.seller.subscription.tier if sale.seller.subscription else None,
                    details=f"Sale of {sale.plant.name} for ₱{sale.price}"
                )

        sale.save()
        return Response(self.get_serializer(sale).data)


# NEW: Set Buyer for Sale
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def set_sale_buyer(request, sale_id):
    """Allow users to accept a sale (become the buyer)"""
    sale = get_object_or_404(Sale, id=sale_id)
    
    if sale.status != 'pending':
        return Response(
            {'detail': 'This sale is no longer available.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if sale.seller == request.user:
        return Response(
            {'detail': 'You cannot buy your own plant.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    sale.buyer = request.user
    sale.save()
    
    return Response(SaleSerializer(sale).data)


# NEW: Leaderboard View
@api_view(['GET'])
@permission_classes([AllowAny])
def leaderboard_view(request):
    """Return top users by points and completed trades"""
    limit = int(request.query_params.get('limit', 10))
    
    # Get all users with their stats
    users = User.objects.annotate(
        completed_trades=Count('sent_requests', filter=Q(sent_requests__status='completed')) + 
                         Count('plants__trade_requests', filter=Q(plants__trade_requests__status='completed'))
    ).order_by('-points', '-completed_trades')[:limit]
    
    leaderboard_data = []
    for rank, user in enumerate(users, 1):
        completed_trades = (
            TradeRequest.objects.filter(requester=user, status='completed').count() +
            TradeRequest.objects.filter(plant__owner=user, status='completed').count()
        )
        leaderboard_data.append({
            'id': user.id,
            'username': user.username,
            'points': user.points,
            'level': user.level,
            'completed_trades': completed_trades,
            'rank': rank
        })
    
    serializer = LeaderboardUserSerializer(leaderboard_data, many=True)
    return Response({
        'leaderboard': serializer.data,
        'total_count': len(leaderboard_data)
    })


# NEW: Subscription Tier List View (public)
class SubscriptionTierListView(generics.ListAPIView):
    queryset = SubscriptionTier.objects.all()
    serializer_class = SubscriptionTierSerializer
    permission_classes = [AllowAny]


# NEW: Get User's Current Subscription
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_subscription(request):
    """Get user's current subscription details"""
    user = request.user
    
    try:
        subscription = user.subscription
        serializer = SubscriptionSerializer(subscription)
        return Response(serializer.data)
    except Subscription.DoesNotExist:
        # Create free tier subscription if doesn't exist
        free_tier = SubscriptionTier.objects.filter(tier='free').first()
        if not free_tier:
            # Create free tier if it doesn't exist
            free_tier = SubscriptionTier.objects.create(
                tier='free',
                name='Free',
                price=0,
                commission_rate=Decimal('0.05'),
                monthly_bonus_points=0,
                active_listings=5
            )
        
        subscription = Subscription.objects.create(
            user=user,
            tier=free_tier,
            status='active'
        )
        user.current_subscription_tier = 'free'
        user.save()
        
        serializer = SubscriptionSerializer(subscription)
        return Response(serializer.data)


# NEW: Subscribe to a Tier
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def subscribe_to_tier(request):
    """Subscribe user to a tier"""
    user = request.user
    tier_id = request.data.get('tier_id')
    
    tier = get_object_or_404(SubscriptionTier, id=tier_id)
    
    if tier.tier == 'free':
        return Response(
            {'detail': 'Free tier cannot be subscribed to directly.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Get or create current subscription
    subscription, created = Subscription.objects.get_or_create(user=user)
    previous_tier = subscription.tier
    
    # Update subscription
    subscription.tier = tier
    subscription.status = 'active'
    subscription.start_date = timezone.now()
    subscription.end_date = None
    subscription.renewal_date = timezone.now() + timezone.timedelta(days=30)
    subscription.auto_renew = True
    subscription.save()
    
    # Update user's cached tier
    user.current_subscription_tier = tier.tier
    user.save()
    
    # Log the subscription change
    SubscriptionLog.objects.create(
        user=user,
        action='upgrade' if previous_tier is None or previous_tier.price < tier.price else 'downgrade',
        previous_tier=previous_tier,
        new_tier=tier,
        details=f"User subscribed to {tier.name}"
    )
    
    # Award initial bonus points
    if tier.monthly_bonus_points > 0:
        user.points += tier.monthly_bonus_points
        user.save()
        
        SubscriptionLog.objects.create(
            user=user,
            action='bonus_claimed',
            new_tier=tier,
            details=f"Initial bonus: +{tier.monthly_bonus_points} points"
        )
    
    return Response({
        'message': f'Successfully subscribed to {tier.name}',
        'subscription': SubscriptionSerializer(subscription).data
    })


# NEW: Claim Monthly Bonus Points
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def claim_bonus_points(request):
    """Claim monthly bonus points"""
    user = request.user
    
    try:
        subscription = user.subscription
    except Subscription.DoesNotExist:
        return Response(
            {'detail': 'No subscription found.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if not subscription.is_active():
        return Response(
            {'detail': 'Subscription is not active.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not subscription.tier or subscription.tier.monthly_bonus_points == 0:
        return Response(
            {'detail': 'Your tier does not include bonus points.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if already claimed this month
    today = timezone.now()
    month_start = today.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    if subscription.bonus_points_claimed_this_month and subscription.bonus_points_claim_date and subscription.bonus_points_claim_date >= month_start:
        return Response(
            {'detail': 'You have already claimed your bonus this month.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Award bonus points
    bonus = subscription.tier.monthly_bonus_points
    user.points += bonus
    user.update_level()
    user.save()
    
    subscription.bonus_points_claimed_this_month = True
    subscription.bonus_points_claim_date = timezone.now()
    subscription.save()
    
    # Log the bonus
    SubscriptionLog.objects.create(
        user=user,
        action='bonus_claimed',
        new_tier=subscription.tier,
        details=f"Claimed {bonus} bonus points"
    )
    
    return Response({
        'message': f'Successfully claimed {bonus} bonus points!',
        'new_balance': user.points
    })


# NEW: Feature a Plant Listing
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def feature_listing(request, plant_id):
    """Feature a plant listing"""
    user = request.user
    plant = get_object_or_404(Plant, id=plant_id)
    
    if plant.owner != user:
        return Response(
            {'detail': 'You can only feature your own plants.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    if plant.status != 'available':
        return Response(
            {'detail': 'Plant must be available to feature.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        subscription = user.subscription
    except Subscription.DoesNotExist:
        return Response(
            {'detail': 'No subscription found.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if not user.can_feature_listing():
        return Response(
            {'detail': f'You cannot feature more plants this month. Your tier allows {subscription.tier.featured_listings_per_month}.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Create featured listing
    end_date = timezone.now() + timezone.timedelta(days=subscription.tier.featured_listing_duration_days)
    featured = FeaturedListing.objects.create(
        plant=plant,
        user=user,
        end_date=end_date
    )
    
    # Update subscription counter
    subscription.featured_listings_used += 1
    subscription.save()
    
    # Log the action
    SubscriptionLog.objects.create(
        user=user,
        action='featured_used',
        new_tier=subscription.tier,
        details=f"Featured plant: {plant.name} for {subscription.tier.featured_listing_duration_days} days"
    )
    
    return Response({
        'message': f'Plant featured for {subscription.tier.featured_listing_duration_days} days!',
        'featured_listing': FeaturedListingSerializer(featured).data
    })


# NEW: Get Featured Listings
@api_view(['GET'])
@permission_classes([AllowAny])
def get_featured_listings(request):
    """Get all active featured listings"""
    today = timezone.now()
    featured_listings = FeaturedListing.objects.filter(
        status='active',
        end_date__gte=today
    ).select_related('plant', 'user').order_by('-start_date')
    
    serializer = FeaturedListingSerializer(featured_listings, many=True)
    return Response(serializer.data)