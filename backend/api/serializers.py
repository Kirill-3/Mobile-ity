from rest_framework import serializers
from django.contrib.auth.hashers import make_password
from backend.browse_games.models import Users

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Users
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        password = validated_data.pop('password')
        validated_data['password_hash'] = make_password(password)
        return Users.objects.create(**validated_data)
