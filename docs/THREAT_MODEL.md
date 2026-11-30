# Threat Model — Incident Desk (`ndorijunior.site`)

## System boundary

Browser (`https://www.ndorijunior.site`) → Vercel Edge / TLS Proxy → Django WSGI application (`config.settings.production`) → Neon Serverless PostgreSQL (TLS `sslmode=require`).
Administrative user provisioning is performed via `/admin/` (`is_staff` / `is_superuser`). GitHub Actions (`ci-cd-devsecops`) executes unit, PostgreSQL integration, SQLi remediation, SAST (Bandit/Ruff), SCA (`pip-audit`), secret scanning (Gitleaks), DAST (OWASP ZAP Baseline), and `manage.py check --deploy` gates on pushes and pull requests.

## Assets and implemented controls

| Asset | Implemented control | Evidence |
|---|---|---|
| Incident records (`Incident`) | Owner-scoped queryset for standard users; server-bound `created_by`; deletion strictly restricted to Administrators (`AdminRequiredMixin` → HTTP 403) | `incidents/views.py`, `RoleBasedAccessControlTests` & `IncidentSecurityTests` |
| Credentials & sessions | PBKDF2 password hashing (min 12 chars), DB-backed sessions (`HttpOnly`, `Secure`, `SameSite=Lax`, 30 min lifetime), session rotation on login, POST+CSRF logout | `config/settings/base.py`, `config/settings/production.py`, `SessionTests` |
| Signing key & DB credentials | Stored exclusively in Vercel/local environment variables (`.env` git-ignored); fail-closed checks in `production.py`; Gitleaks CI scan | `config/settings/production.py`, `ProductionConfigurationTests` |
| Search & user inputs | Parameterized Django ORM queries (`Incident.objects.filter(...)`), strict field length validators, autoescaped templates, strict CSP (`script-src 'self'; style-src 'self'`) | `training/search.py`, `SearchHardeningTests`, `ResponsePolicyMiddleware` |
| Source & release pipeline | Automated CI/CD workflow with SQLite + PostgreSQL 17 tests, Bandit, Ruff, `pip-audit`, Gitleaks, OWASP ZAP Baseline & `--deploy` check | `.github/workflows/tests.yml` |

## Prioritized STRIDE Threat Table

*Scoring scale: Low / Medium / High. Priority reflects realistic exposure of an internet-facing student capstone.*

| ID / STRIDE | Asset & DFD element | Scenario & assumption | Likelihood | Impact | Implemented control | Verification | Status |
|---|---|---|---|---|---|---|---|
| **T1 — Elevation of Privilege (E)** | `Incident` deletion & cross-tenant access (`Browser → Django Views`) | Authenticated standard user attempts to view another user's incident or invoke `/incidents/<pk>/delete/` directly | High | High | `OwnedIncidentsMixin` scopes standard users to `created_by=request.user` (404 otherwise); `AdminRequiredMixin` enforces HTTP 403 on deletion for non-admins | `test_other_users_incident_and_missing_incident_are_not_found`, `test_simple_user_cannot_delete_even_own_incident` | **Mitigated** |
| **T2 — Tampering / Information Disclosure (T, I)** | Database queries (`Django → DB`) | Attacker submits SQL meta-characters (`%' OR 1=1 --`) in title or search inputs to disclose other owners' records | Medium | High | Replaced raw SQL string concatenation in `training/search.py` with owner-scoped Django ORM lookup; `IncidentForm` uses ORM binding | `test_sql_shaped_title_is_stored_as_data`, `SearchHardeningTests` (5/5), Bandit SAST | **Mitigated** |
| **T3 — Spoofing / Cross-Site Request Forgery (S)** | Authenticated state-changing endpoints (`/incidents/new/`, `/incidents/<pk>/delete/`, `/accounts/logout/`) | Victim's browser is tricked by a third-party origin into creating/deleting incidents or logging out | Medium | Medium | `CsrfViewMiddleware`, `SameSite=Lax` cookies, explicit HTTPS `CSRF_TRUSTED_ORIGINS` (no wildcards), POST-only logout & deletion | `test_create_requires_csrf_proof`, `test_cross_origin_post_is_rejected_even_with_cookie_and_token`, `test_admin_can_view_all_and_delete_incident_with_csrf` | **Mitigated** |
| **T4 — Tampering / Stored XSS (T, E)** | Incident title/description rendered in HTML (`DB → Browser`) | User stores `<script>` payload to execute JS in an administrator's browser when reviewing all incidents | Medium | High | Django template autoescaping + strict `Content-Security-Policy` (`script-src 'self'`, zero inline JS/CSS across CV and app) + `HttpOnly` session cookie | `test_script_shaped_text_is_escaped_on_list_and_detail`, `test_private_pages_have_no_store_and_security_headers`, ZAP Baseline | **Mitigated** |
| **T5 — Information Disclosure (I)** | Secrets & TLS transport (`GitHub / Vercel / Neon`) | Accidental commit of `DJANGO_SECRET_KEY` or `DATABASE_URL`, or cleartext HTTP session interception | Low | High | `.gitignore` excludes `.env*`; `production.py` enforces `SECURE_SSL_REDIRECT`, `ssl_require=True`, 50+ char secret; Gitleaks scans full Git history | `ProductionConfigurationTests`, Gitleaks CI job | **Mitigated** |
| **T6 — Denial of Service / Brute Force (D, S)** | `/accounts/login/` & navbar login endpoint | Automated credential stuffing against user/admin accounts | Medium | Medium | 12-char password policy + oversized payload cap (`DATA_UPLOAD_MAX_MEMORY_SIZE = 128 KB`) + Vercel WAF; application-level rate limiting documented as residual risk | Residual risk accepted for v1 capstone; recommended next step: `django-axes` or Vercel Firewall rate-limit rule | **Accepted / Partial** |
