from django.urls import path
from .views import ForumCategoryList

urlpatterns = [
    path('categories/', ForumCategoryList.as_view(), name='forum-categories'),
]
