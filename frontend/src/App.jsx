import { lazy, Suspense } from "react";
import { CommerceGate } from './components/commerce/CommerceGate.jsx';
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SiteLayout } from "./layouts/SiteLayout.jsx";
import { AboutPage } from "./pages/public/AboutPage.jsx";
import { CollectionsPage } from "./pages/public/CollectionsPage.jsx";
import { ContactPage } from "./pages/public/ContactPage.jsx";
import { HomePage } from "./pages/public/HomePage.jsx";
import { LegalPage } from "./pages/public/LegalPage.jsx";
import { NotFoundPage } from "./pages/public/NotFoundPage.jsx";
import { PersonalizadosPage } from "./pages/public/PersonalizadosPage.jsx";
import { ProcessPage } from "./pages/public/ProcessPage.jsx";
import { ProductPage } from "./pages/public/ProductPage.jsx";
import { StorePreviewPage } from "./pages/public/StorePreviewPage.jsx";
import { CartPage } from "./pages/public/CartPage.jsx";
import { CategoryCatalogPage } from "./pages/public/CategoryCatalogPage.jsx";
import { CollectionPage } from "./pages/public/CollectionPage.jsx";
import { CoursesPage } from "./pages/public/CoursesPage.jsx";
import { CoursePage } from "./pages/public/CoursePage.jsx";
import { CheckoutPage } from "./pages/public/CheckoutPage.jsx";
import { CustomerAccountPage } from "./pages/public/CustomerAccountPage.jsx";
import { CustomerAuthPage } from "./pages/public/CustomerAuthPage.jsx";
import { CustomerActivationPage } from './pages/public/CustomerActivationPage.jsx';
import { OrderPage } from "./pages/public/OrderPage.jsx";
import "./styles/global.css";

// The admin panel is only for the store team: it is downloaded when /admin opens,
// so shoppers never load its code.
const AdminPage = lazy(() =>
  import("./pages/admin/AdminPage.jsx").then((module) => ({ default: module.AdminPage })),
);
const AdminInvitePage = lazy(() =>
  import("./pages/admin/AdminInvitePage.jsx").then((module) => ({ default: module.AdminInvitePage })),
);
const AdminForgotPasswordPage = lazy(() =>
  import("./pages/admin/AdminPasswordPage.jsx").then((module) => ({ default: module.AdminForgotPasswordPage })),
);
const AdminResetPasswordPage = lazy(() =>
  import("./pages/admin/AdminPasswordPage.jsx").then((module) => ({ default: module.AdminResetPasswordPage })),
);
const adminLoading = (
  <main className="admin-login">
    <p role="status">Carregando o painel…</p>
  </main>
);

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={adminLoading}>
        <Routes>
          <Route path="admin" element={<AdminPage />} />
          <Route path="admin/convite" element={<AdminInvitePage />} />
          <Route path="admin/esqueci-a-senha" element={<AdminForgotPasswordPage />} />
          <Route path="admin/redefinir-senha" element={<AdminResetPasswordPage />} />
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="inicio" element={<Navigate to="/" replace />} />
            <Route path="sobre" element={<AboutPage />} />
            <Route path="colecoes" element={<CollectionsPage />} />
            <Route path="colecoes/:slug" element={<CollectionPage />} />
            <Route path="loja" element={<StorePreviewPage />} />
            <Route
              path="brincos"
              element={<CategoryCatalogPage category="brincos" />}
            />
            <Route
              path="aneis"
              element={<CategoryCatalogPage category="aneis" />}
            />
            <Route
              path="colares"
              element={<CategoryCatalogPage category="colares" />}
            />
            <Route
              path="pulseiras"
              element={<CategoryCatalogPage category="pulseiras" />}
            />
            <Route
              path="novidades"
              element={
                <StorePreviewPage
                  title="Peças recém-chegadas"
                  eyebrow="Novidades"
                  description="Conheça as peças publicadas mais recentemente no catálogo."
                />
              }
            />
            <Route
              path="promocoes"
              element={
                <StorePreviewPage
                  promotions
                  title="Ofertas da coleção"
                  eyebrow="Promoções"
                  description="Peças com preço promocional real, validado diretamente pelo catálogo."
                  emptyText="Nenhuma promoção está disponível no momento."
                />
              }
            />
            <Route path="cursos" element={<CoursesPage />} />
            <Route path="cursos/:slug" element={<CoursePage />} />
            <Route path="produto/:slug" element={<ProductPage />} />
            <Route path="carrinho" element={<CommerceGate><CartPage /></CommerceGate>} />
            <Route path="checkout" element={<CommerceGate><CheckoutPage /></CommerceGate>} />
            <Route path="pedido/:code" element={<CommerceGate><OrderPage /></CommerceGate>} />
            <Route path="login" element={<CommerceGate><CustomerAuthPage mode="login" /></CommerceGate>} />
            <Route path="cadastro" element={<CommerceGate><CustomerAuthPage mode="register" /></CommerceGate>} />
            <Route path="ativar-conta" element={<CommerceGate><CustomerActivationPage /></CommerceGate>} />
            <Route path="recuperar-senha" element={<CommerceGate><CustomerAuthPage mode="forgot" /></CommerceGate>} />
            <Route path="redefinir-senha" element={<CommerceGate><CustomerAuthPage mode="reset" /></CommerceGate>} />
            <Route path="minha-conta" element={<CommerceGate><CustomerAccountPage /></CommerceGate>} />
            <Route path="personalizados" element={<PersonalizadosPage />} />
            <Route path="como-e-feito" element={<ProcessPage />} />
            <Route path="contato" element={<ContactPage />} />
            <Route path="privacidade" element={<LegalPage type="privacy" />} />
            <Route path="termos" element={<LegalPage type="terms" />} />
            <Route
              path="trocas-e-devolucoes"
              element={<LegalPage type="returns" />}
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
