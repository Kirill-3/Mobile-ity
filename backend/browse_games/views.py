from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q, Max

from backend.games_details.models import Game
from backend.games_details.serializers import GameSerializer
from .models import AccessibilityOptions, Genres
from .serializers import AccessibilityOptionsSerializer, GenresSerializer

class GamesList(APIView):
    """
    API endpoint to retrieve a filtered and sorted list of games.

    Supports filtering by search term, genre, accessibility options, price, 
    and age rating. Also supports sorting by accessibility, rating, price, 
    release date, and popularity.

    Query Parameters:
        search (str, optional): Keyword to search in game titles or genres.
        accessibility (list[str], optional): List of accessibility features to filter by.
        genre (list[str], optional): List of genres to filter by.
        min_price (decimal, optional): Minimum price to filter games.
        max_price (decimal, optional): Maximum price to filter games.
        age_rating (int, optional): Maximum age rating to filter games.
        sorting_criteria (str, optional): Determines sorting order. Options include:
            - 'accessibility_desc'
            - 'rating_desc'
            - 'price_asc'
            - 'price_desc'
            - 'date_desc'
            - 'date_asc'
            - 'popularity_desc'
            - 'popularity_asc'

    Returns:
        Response: JSON list of serialized games matching the filters.
    """
    def get(self, request):
        search = request.GET.get('search', '').strip()
        accessibility_filters = request.GET.getlist('accessibility')
        genre_filters = request.GET.getlist('genre')
        min_price = request.GET.get('min_price')
        max_price = request.GET.get('max_price')
        age_rating = request.GET.get('age_rating')
        sorting_criteria = request.GET.get('sorting_criteria')

        qs = Game.objects.all()

        # Search filter
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(genre__genre_name__icontains=search)
            )

        # Accessibility filter
        if accessibility_filters:
            for acc_option in accessibility_filters:
                qs = qs.filter(accessibility_options__accessibility_name=acc_option)
            qs = qs.distinct()

        # Genre filter
        if genre_filters:
            qs = qs.filter(genre__genre_name__in=genre_filters).distinct()

        # Age rating filter
        if age_rating:
            qs = qs.filter(age_rating__lte=age_rating)

        # Price filter
        if min_price:
            qs = qs.filter(price__gte=min_price)
        if max_price:
            qs = qs.filter(price__lte=max_price)

        # Sorting
        if sorting_criteria == 'accessibility_desc':
            qs = qs.order_by('-accessibility_rating')
        elif sorting_criteria == 'rating_desc':
            qs = qs.order_by('-general_rating')
        elif sorting_criteria == 'price_asc':
            qs = qs.order_by('price')
        elif sorting_criteria == 'price_desc':
            qs = qs.order_by('-price')
        elif sorting_criteria == 'date_desc':
            qs = qs.order_by('-release_date')
        elif sorting_criteria == 'date_asc':
            qs = qs.order_by('release_date')
        elif sorting_criteria == 'popularity_desc':
            qs = qs.order_by('-popularity')
        elif sorting_criteria == 'popularity_asc':
            qs = qs.order_by('popularity')
        else:
            qs = qs.order_by('title')  # Default sort

        serializer = GameSerializer(qs, many=True)
        data = serializer.data

        # Normalize icon URLs for frontend
        for item in data:
            if item.get('icon_url') and not item['icon_url'].startswith('/'):
                item['icon_url'] = f"/game-data/{item['icon_url']}"

        return Response(data)
    

class AccessibilityOptionsList(APIView):
    """
    API endpoint to list all available accessibility options for games.

    Returns:
        Response: JSON list of serialized accessibility options.
    """
    def get(self, request):
        options = AccessibilityOptions.objects.all()
        serializer = AccessibilityOptionsSerializer(options, many=True)
        return Response(serializer.data)
    

class GenresList(APIView):
    """
    API endpoint to list all available game genres.

    Returns:
        Response: JSON list of serialized genres.
    """
    def get(self, request):
        genres = Genres.objects.all()
        serializer = GenresSerializer(genres, many=True)
        return Response(serializer.data)
    

class MaxPrice(APIView):
    """
    API endpoint to retrieve the maximum price among all games.

    Returns:
        Response: JSON object with a single key 'max_price'. If no games
        exist, returns 999 as the default maximum price.
    """
    def get(self, request):
        max_price_dict = Game.objects.aggregate(Max('price'))
        max_p = max_price_dict['price__max']
        return Response({'max_price': max_p if max_p else 999})
