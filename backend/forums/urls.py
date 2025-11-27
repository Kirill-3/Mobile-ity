from django.urls import path
from .views import ForumCategoryList, ForumThreadList

urlpatterns = [
    path('categories/', ForumCategoryList.as_view(), name='forum-categories'),
    path("<slug:slug>/threads/", ForumThreadList.as_view()),

]
