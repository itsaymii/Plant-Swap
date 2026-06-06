from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Plant
from .serializers import PlantSerializer

@api_view(['GET'])
def health_check(request):
    return Response({"message": "PlantSwap Django Backend is connected! 🌿"})

@api_view(['GET'])
def plant_list(request):
    plants = Plant.objects.all()
    serializer = PlantSerializer(plants, many=True)
    return Response(serializer.data)