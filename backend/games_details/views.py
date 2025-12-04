"""
API views for game details endpoints.
"""
from rest_framework.decorators import api_view 
from rest_framework.response import Response
from rest_framework import status
from .models import Game, GameClickTracker, Review
from .serializers import GameSerializer, ReviewSerializer
from backend.browse_games.models import Users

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
            
            game.popularity += 1
            game.save()
            
            return Response({'status': 'success', 'new_score': game.popularity})
        else:
            return Response({'status': 'ignored', 'message': 'Already counted for this session'})

    except Game.DoesNotExist:
        return Response({'error': 'Game not found'}, status=404)
    
# API to save Review
@api_view(['POST'])
def add_review(request, pk):
    """
    Creates a new review for a specific game.

    This endpoint allows a registered user to submit a rating and text review 
    for a game identified by its primary key (pk).

    Args:
        request (Request): The DRF request object containing data (user_id, rating, review_text).
        pk (int): The primary key (ID) of the game being reviewed.

    Expected JSON Payload:
        {
            "user_id": int,
            "rating": int,
            "review_text": str
        }

    Returns:
        Response: 
            - 201 CREATED: With the serialized review data on success.
            - 400 BAD REQUEST: If fields are missing or an invalid operation occurs.
            - 404 NOT FOUND: If the specified User or Game does not exist.
    """
    try:
        user_id = request.data.get('user_id')
        rating = request.data.get('rating')
        review_text = request.data.get('review_text')

        if not all([user_id, rating, review_text]):
             return Response({"error": "Missing fields"}, status=status.HTTP_400_BAD_REQUEST)
        user = Users.objects.get(id=user_id)
        game = Game.objects.get(id=pk)
        review = Review.objects.create(
            user=user,
            game=game,
            rating=rating,
            review_text=review_text
        )
        serializer = ReviewSerializer(review)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    except Users.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except Game.DoesNotExist:
        return Response({"error": "Game not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
