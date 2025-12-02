from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q, Max

from backend.games_details.models import Game
from backend.games_details.serializers import GameSerializer
from .models import AccessibilityOptions, Genres
from .serializers import AccessibilityOptionsSerializer, GenresSerializer

class GamesList(APIView):
    def get(self, request):
        search = request.GET.get('search', '').strip()
        accessibility_filters = request.GET.getlist('accessibility')
        genre_filters = request.GET.getlist('genre')
        min_price = request.GET.get('min_price')
        max_price = request.GET.get('max_price')
        age_rating = request.GET.get('age_rating')
        sorting_criteria = request.GET.get('sorting_criteria')

        qs = Game.objects.all()

        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(genre__genre_name__icontains=search)
            )

       # Accessibility Filter Logic
        if accessibility_filters:
            # Loop through every selected filters
            for acc_option in accessibility_filters:
                qs = qs.filter(
                    accessibility_options__accessibility_name=acc_option
                )
        
            qs = qs.distinct()
      
        # Genre Filter
        if genre_filters:
            qs = qs.filter(genre__genre_name__in=genre_filters).distinct()

        # Age Rating Filter
        if age_rating := request.GET.get('age_rating'):
            qs = qs.filter(age_rating__lte=age_rating)

        # Price Filter
        if min_price:
            qs = qs.filter(price__gte=min_price)
        if max_price:
            qs = qs.filter(price__lte=max_price)


        # Sorting Logic
        if sorting_criteria == 'accessibility_desc':
            qs = qs.order_by('-accessibility_rating') # General Rating High to Low
        elif sorting_criteria == 'rating_desc':
            qs = qs.order_by('-general_rating')       # General Rating High to Low
        elif sorting_criteria == 'price_asc':
            qs = qs.order_by('price')                 # Price Low to High
        elif sorting_criteria == 'price_desc':
            qs = qs.order_by('-price')                # Price High to Low
        elif sorting_criteria == 'date_desc':
            qs = qs.order_by('-release_date')         # Newest first
        elif sorting_criteria == 'date_asc':
            qs = qs.order_by('release_date')          # Oldest first
        elif sorting_criteria == 'popularity_desc':
            qs = qs.order_by('-popularity')           # Most popular first
        elif sorting_criteria == 'popularity_asc':
            qs = qs.order_by('popularity')            # Least popular first
        else:
            # Default sort (optional, maybe alphabetical or by ID)
            qs = qs.order_by('title')

        serializer = GameSerializer(qs, many=True)
        data = serializer.data

        # Ensure frontend can load icons via static URL prefix if needed
        for item in data:
            if item.get('icon_url'):
                # If your DB stores a relative path like "icons/foo.png", this makes it consistent.
                if not item['icon_url'].startswith('/'):
                    item['icon_url'] = f"/game-data/{item['icon_url']}"
                # If it already contains a leading slash, we leave it (so "/game-data/foo.png" stays).
        return Response(data)
    
class AccessibilityOptionsList(APIView):
    def get(self, request):
        options = AccessibilityOptions.objects.all()
        serializer = AccessibilityOptionsSerializer(options, many=True)
        return Response(serializer.data)
    
class GenresList(APIView):
    def get(self, request):

        genres = Genres.objects.all()
        serializer = GenresSerializer(genres, many=True)
        return Response(serializer.data)
    
class MaxPrice(APIView):
    def get(self, request):
        max_price_dict = Game.objects.aggregate(Max('price'))
        max_p = max_price_dict['price__max']

        # Return 999 if no games found
        return Response({'max_price': max_p if max_p else 999})



