from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from backend.browse_games.models import Users
from .models import Favourite
from .serializers import FavouriteSerializer
from django.db import connection


class AddFavouriteView(APIView):
    def post(self, request):
        user_id = request.data.get("user_id")
        game_id = request.data.get("game_id")

        if not user_id or not game_id:
            return Response(
                {"error": "user_id and game_id required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = Users.objects.get(id=user_id)
        except Users.DoesNotExist:
            return Response(
                {"error": "User not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )        
        if Favourite.objects.filter(user=user, game=game_id).exists():
            return Response(
                {"error": "Game already in favourites"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO favourited_games (user_id, game_id) VALUES (%s, %s)",
                [user_id, game_id]
            )
        return Response(
            {
                "message": "Game added to favourites",
                "user_id": user_id,
                "game_id": game_id
            }, 
            status=status.HTTP_201_CREATED
        )


class RemoveFavouriteView(APIView):
    def delete(self, request):
        user_id = request.data.get("user_id")
        game_id = request.data.get("game_id")

        if not user_id or not game_id:
            return Response(
                {"error": "user_id and game_id required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )        
        try:
            favourite = Favourite.objects.get(user_id=user_id, game=game_id)
            favourite.delete()
            return Response(
                {"message": "Game removed from favourites"}, 
                status=status.HTTP_200_OK
            )
        except Favourite.DoesNotExist:
            return Response(
                {"error": "Favourite not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )


class GetFavouritesView(APIView):
    def get(self, request, user_id):
        try:
            user = Users.objects.get(id=user_id)
        except Users.DoesNotExist:
            return Response(
                {"error": "User not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )
        favourites = Favourite.objects.filter(user=user)
        serializer = FavouriteSerializer(favourites, many=True)
        return Response(
            {
                "user_id": user_id,
                "username": user.username,
                "favourites": serializer.data,
                "count": favourites.count()
            }, 
            status=status.HTTP_200_OK
        )


class CheckFavouriteView(APIView):
    def get(self, request):
        user_id = request.query_params.get("user_id")
        game_id = request.query_params.get("game_id")

        if not user_id or not game_id:
            return Response(
                {"error": "user_id and game_id required"}, 
                status=status.HTTP_400_BAD_REQUEST
            ) 
        is_favourited = Favourite.objects.filter(
            user_id=user_id, 
            game=game_id
        ).exists()

        return Response(
            {"is_favourited": is_favourited}, 
            status=status.HTTP_200_OK
        )
