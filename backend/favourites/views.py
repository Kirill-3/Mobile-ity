from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from backend.browse_games.models import Users
from .models import Favorite
from .serializers import FavoriteSerializer
from django.db import connection


class AddFavoriteView(APIView):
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


        if Favorite.objects.filter(user=user, game=game_id).exists():
            return Response(
                {"error": "Game already in favorites"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO favourited_games (user_id, game_id) VALUES (%s, %s)",
                [user_id, game_id]
            )

        return Response(
            {
                "message": "Game added to favorites",
                "user_id": user_id,
                "game_id": game_id
            }, 
            status=status.HTTP_201_CREATED
        )


class RemoveFavoriteView(APIView):
    def delete(self, request):
        user_id = request.data.get("user_id")
        game_id = request.data.get("game_id")

        if not user_id or not game_id:
            return Response(
                {"error": "user_id and game_id required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            favorite = Favorite.objects.get(user_id=user_id, game=game_id)
            favorite.delete()
            return Response(
                {"message": "Game removed from favorites"}, 
                status=status.HTTP_200_OK
            )
        except Favorite.DoesNotExist:
            return Response(
                {"error": "Favorite not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )


class GetFavoritesView(APIView):
    def get(self, request, user_id):
        try:
            user = Users.objects.get(id=user_id)
        except Users.DoesNotExist:
            return Response(
                {"error": "User not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )

        favorites = Favorite.objects.filter(user=user)
        serializer = FavoriteSerializer(favorites, many=True)
        return Response(
            {
                "user_id": user_id,
                "username": user.username,
                "favorites": serializer.data,
                "count": favorites.count()
            }, 
            status=status.HTTP_200_OK
        )


class CheckFavoriteView(APIView):
    def get(self, request):
        user_id = request.query_params.get("user_id")
        game_id = request.query_params.get("game_id")

        if not user_id or not game_id:
            return Response(
                {"error": "user_id and game_id required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        is_favorited = Favorite.objects.filter(
            user_id=user_id, 
            game=game_id
        ).exists()

        return Response(
            {"is_favorited": is_favorited}, 
            status=status.HTTP_200_OK
        )
