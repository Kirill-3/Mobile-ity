from django.urls import path
from .views import ForumCategoryList, ForumThreadList, ForumCategoryDetail, ForumThreadList, ForumThreadDetail, ForumPostListCreate

urlpatterns = [
    path('categories/', ForumCategoryList.as_view(), name='forum-categories'),
    path('categories/<slug:slug>/', ForumCategoryDetail.as_view(), name='forum-category-detail'),

    path('<slug:slug>/threads/', ForumThreadList.as_view()),             # list/create threads
    path('threads/<slug:slug>/', ForumThreadDetail.as_view()),           # view single thread
    path('threads/<slug:slug>/posts/', ForumPostListCreate.as_view()),   # list/create posts

]
