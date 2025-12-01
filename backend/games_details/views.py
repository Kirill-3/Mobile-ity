"""
API views for game details endpoints.
"""
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Game, GameClickTracker
from .serializers import GameSerializer

@api_view(['GET'])
def game_detail(request, pk):
    """
    Retrieves detailed information for a specific game.
    
    Args:
        request: HTTP request object.
        pk (int): Primary key of the game to retrieve.
        
    Returns:
        Response: JSON response containing game details or error message.
        - 200: Game found and returned successfully.
        - 404: Game not found.
    """
    try:
        game = Game.objects.prefetch_related('accessibility_options').get(pk=pk)
    except Game.DoesNotExist:
        return Response({"error": "Game not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = GameSerializer(game)
    return Response(serializer.data)

@api_view(['POST'])
def track_game_popularity(request, game_id):
    """
    Increments the popularity score for a specific game.
    
    Args:
        request: HTTP request object.
        game_id (int): Primary key of the game to update.

    Returns:
        Response: JSON response indicating success or failure.
        - 200: Popularity incremented successfully.
        - 404: Game not found.
    """
    if not request.session.session_key:
        request.session.create()
    
    visitor_key = request.session.session_key

    try:
        game = Game.objects.get(id=game_id)
        
        # Check if click already recorded
        already_clicked = GameClickTracker.objects.filter(
            game=game, 
            session_key=visitor_key
        ).exists()

        if not already_clicked:
            GameClickTracker.objects.create(game=game, session_key=visitor_key)
            
            game.popularity_score += 1
            game.save()
            
            return Response({'status': 'success', 'new_score': game.popularity})
        else:
            return Response({'status': 'ignored', 'message': 'Already counted for this session'})

    except Game.DoesNotExist:
        return Response({'error': 'Game not found'}, status=404)