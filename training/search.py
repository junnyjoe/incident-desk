"""Remediated incident search using owner-scoped Django ORM query (no SQL concatenation)."""
from django.db import connection
from incidents.models import Incident


def search_incidents(user_id, query):
    if connection.vendor != "sqlite":
        raise RuntimeError("The isolated exercise requires its SQLite database.")
    qs = (
        Incident.objects.filter(created_by_id=int(user_id), title__icontains=query or "")
        .order_by("-created_at", "-pk")
        .values("id", "title", "description")[:20]
    )
    return list(qs)
