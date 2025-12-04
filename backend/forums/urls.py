"""
URL configuration for the Forums module.

This module defines all API routes related to forum categories,
threads, and posts, including listing, detail views, and creation
of new threads and posts.
"""

from django.urls import path
from .views import ForumCategoryList, ForumThreadList, ForumCategoryDetail, ForumThreadList, ForumThreadDetail, ForumPostListCreate

urlpatterns = [
    path('categories/', ForumCategoryList.as_view(), name='forum-categories'),
    path('categories/<slug:slug>/', ForumCategoryDetail.as_view(), name='forum-category-detail'),

    path('<slug:slug>/threads/', ForumThreadList.as_view(), name='forum-thread-list'),           # list/create threads
    path('threads/<slug:slug>/', ForumThreadDetail.as_view(), name='forum-thread-detail'),       # view single thread
    path('threads/<slug:slug>/posts/', ForumPostListCreate.as_view(), name='forum-post-list-create'),  # list/create posts

]