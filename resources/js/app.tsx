import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicLayout } from './components/PublicLayout';
import { RequirePermission } from './components/RequirePermission';
import { ScrollToTop } from './components/ScrollToTop';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { AdminLeadsPage } from './pages/admin/LeadsPage';
import { AdminPropertiesPage } from './pages/admin/PropertiesPage';
import { AdminRolesPage } from './pages/admin/RolesPage';
import { AdminStatsPage } from './pages/admin/StatsPage';
import { AdminTestimonialsPage } from './pages/admin/TestimonialsPage';
import { AdminUsersPage } from './pages/admin/UsersPage';

const DASHBOARD_HOME = [
    { permission: 'properties.view', path: 'propiedades' },
    { permission: 'leads.view', path: 'embudo' },
    { permission: 'stats.view', path: 'estadisticas' },
    { permission: 'testimonials.view', path: 'testimonios' },
    { permission: 'users.view', path: 'usuarios' },
    { permission: 'roles.view', path: 'roles' },
];

function AdminHomeRedirect() {
    const { hasPermission } = useAuth();
    const destination =
        DASHBOARD_HOME.find((item) => hasPermission(item.permission))?.path ?? 'propiedades';

    return <Navigate to={destination} replace />;
}

const container = document.getElementById('app');

if (!container) {
    throw new Error('No se encontró el elemento #app.');
}

createRoot(container).render(
    <BrowserRouter>
        <AuthProvider>
            <ScrollToTop />
            <Routes>
                <Route element={<PublicLayout />}>
                    <Route index element={<HomePage />} />
                    <Route path="propiedades/:id" element={<PropertyDetailPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="/admin/login" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminHomeRedirect />} />
                        <Route
                            path="propiedades"
                            element={
                                <RequirePermission permission="properties.view">
                                    <AdminPropertiesPage />
                                </RequirePermission>
                            }
                        />
                        <Route
                            path="embudo"
                            element={
                                <RequirePermission permission="leads.view">
                                    <AdminLeadsPage />
                                </RequirePermission>
                            }
                        />
                        <Route
                            path="estadisticas"
                            element={
                                <RequirePermission permission="stats.view">
                                    <AdminStatsPage />
                                </RequirePermission>
                            }
                        />
                        <Route
                            path="testimonios"
                            element={
                                <RequirePermission permission="testimonials.view">
                                    <AdminTestimonialsPage />
                                </RequirePermission>
                            }
                        />
                        <Route
                            path="usuarios"
                            element={
                                <RequirePermission permission="users.view">
                                    <AdminUsersPage />
                                </RequirePermission>
                            }
                        />
                        <Route
                            path="roles"
                            element={
                                <RequirePermission permission="roles.view">
                                    <AdminRolesPage />
                                </RequirePermission>
                            }
                        />
                    </Route>
                </Route>
            </Routes>
        </AuthProvider>
    </BrowserRouter>
);
