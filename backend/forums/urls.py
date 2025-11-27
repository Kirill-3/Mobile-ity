from django.urls import path
from .views import ForumCategoryList, ForumThreadList, ForumCategoryDetail

urlpatterns = [
    path('categories/', ForumCategoryList.as_view(), name='forum-categories'),
    path('categories/<slug:slug>/', ForumCategoryDetail.as_view(), name='forum-category-detail'),
    path("<slug:slug>/threads/", ForumThreadList.as_view(), name='forum-threads'),

]
