from django.contrib import messages
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.urls import reverse, reverse_lazy
from django.views.generic import CreateView, DeleteView, DetailView, ListView, TemplateView
from .forms import IncidentForm
from .models import Incident


def is_admin_user(user):
    """Return True when the authenticated user holds administrator privileges."""
    return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser))


class HomeCVView(TemplateView):
    template_name = "home.html"


class OwnedIncidentsMixin(LoginRequiredMixin):
    def get_queryset(self):
        # Principle of least privilege:
        # - Administrators can view and manage all incidents.
        # - Standard users can only view their own incidents.
        if is_admin_user(self.request.user):
            return Incident.objects.select_related("created_by").all()
        return Incident.objects.filter(created_by=self.request.user)


class AdminRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    def test_func(self):
        return is_admin_user(self.request.user)

    def handle_no_permission(self):
        if self.request.user.is_authenticated:
            from django.core.exceptions import PermissionDenied
            raise PermissionDenied("Administrator privileges are required for this action.")
        return super().handle_no_permission()


class IncidentListView(OwnedIncidentsMixin, ListView):
    model = Incident
    template_name = "incidents/list.html"
    context_object_name = "incidents"
    paginate_by = 10

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["is_admin"] = is_admin_user(self.request.user)
        return context


class IncidentDetailView(OwnedIncidentsMixin, DetailView):
    model = Incident
    template_name = "incidents/detail.html"
    context_object_name = "incident"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["is_admin"] = is_admin_user(self.request.user)
        return context


class IncidentCreateView(LoginRequiredMixin, CreateView):
    model = Incident
    form_class = IncidentForm
    template_name = "incidents/form.html"

    def form_valid(self, form):
        form.instance.created_by = self.request.user
        response = super().form_valid(form)
        messages.success(self.request, "Your incident has been recorded.")
        return response

    def get_success_url(self):
        return reverse("incidents:detail", kwargs={"pk": self.object.pk})


class IncidentDeleteView(AdminRequiredMixin, DeleteView):
    model = Incident
    template_name = "incidents/confirm_delete.html"
    context_object_name = "incident"
    success_url = reverse_lazy("incidents:list")

    def form_valid(self, form):
        ref = self.object.reference
        response = super().form_valid(form)
        messages.success(self.request, f"Incident {ref} has been deleted.")
        return response
