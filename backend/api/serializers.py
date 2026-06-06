from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Plant, TradeRequest

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'gcash_number', 'points', 'level']
        extra_kwargs = {'password': {'write_only': True}}

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'gcash_number']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            gcash_number=validated_data.get('gcash_number', '')
        )
        return user

class PlantSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source='owner.username', read_only=True)

    class Meta:
        model = Plant
        fields = ['id', 'name', 'description', 'image_url', 'status', 'owner', 'owner_name', 'created_at']
        read_only_fields = ['owner', 'status']