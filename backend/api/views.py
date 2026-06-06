from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes # <-- DITO NAKA-ADD
from django.contrib.auth import get_user_model
from .models import Plant, TradeRequest
from .serializers import UserSerializer, RegisterSerializer, PlantSerializer

User = get_user_model()

# --- AUTH VIEWS ---
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Auto-login after register (generate token)
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)

# --- PLANT VIEWS ---
class PlantListCreateView(generics.ListCreateAPIView):
    serializer_class = PlantSerializer
    permission_classes = [IsAuthenticated] # Kailangan naka-login para mag-list or makakita

    def get_queryset(self):
        # Show only available plants, ordered by newest
        return Plant.objects.filter(status='available').order_by('-created_at')

    def perform_create(self, serializer):
        # MVP Hack: Auto-add 10 points sa user pag nag-list ng plant!
        user = self.request.user
        user.points += 10
        user.save()
        
        serializer.save(owner=user)

# --- NEW USER ENDPOINT ---
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    """Get current logged-in user details"""
    user = request.user
    return Response({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'gcash_number': user.gcash_number,
        'points': user.points,
        'level': user.level
    })