from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
    gcash_number = models.CharField(max_length=15, blank=True, null=True)
    points = models.IntegerField(default=0)
    level = models.CharField(max_length=20, default="Seedling 🌱")

    def __str__(self):
        return self.username

class Plant(models.Model):
    STATUS_CHOICES = [('available', 'Available'), ('traded', 'Traded')]
    
    name = models.CharField(max_length=100)
    description = models.TextField()
    image_url = models.URLField(blank=True, null=True, help_text="Paste an image link (MVP Hack)")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    owner = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='plants')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class TradeRequest(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('accepted', 'Accepted'), ('rejected', 'Rejected')]
    
    plant = models.ForeignKey(Plant, on_delete=models.CASCADE, related_name='trade_requests')
    requester = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='sent_requests')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.requester.username} wants {self.plant.name}"