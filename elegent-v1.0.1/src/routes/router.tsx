import { Suspense, lazy } from 'react';
import { Outlet, RouteObject, createBrowserRouter } from 'react-router-dom';

import paths, { rootPaths } from './paths';

import PageLoader from '../components/loading/PageLoader';
import Splash from 'components/loading/Splash';

const App = lazy(() => import('App'));
const MainLayout = lazy(async () => {
  return Promise.all([
    import('layouts/main-layout'),
    new Promise((resolve) => setTimeout(resolve, 1000)),
  ]).then(([moduleExports]) => moduleExports);
});
const AuthLayout = lazy(async () => {
  return Promise.all([
    import('layouts/auth-layout'),
    new Promise((resolve) => setTimeout(resolve, 1000)),
  ]).then(([moduleExports]) => moduleExports);
});

const Error404 = lazy(async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return import('pages/errors/Error404');
});

const Sales = lazy(async () => {
  return Promise.all([
    import('pages/home/Sales'),
    new Promise((resolve) => setTimeout(resolve, 500)),
  ]).then(([moduleExports]) => moduleExports);
});

const Login = lazy(async () => import('pages/authentication/Login'));
const SignUp = lazy(async () => import('pages/authentication/SignUp'));

const Products = lazy(async () => import('pages/management/Products'));
const Categories = lazy(async () => import('pages/management/Categories'));
const Inventory = lazy(async () => import('pages/management/Inventory'));
const Suppliers = lazy(async () => import('pages/management/Suppliers'));
const Orders = lazy(async () => import('pages/management/Orders'));
const Users = lazy(async () => import('pages/management/Users'));
const LiveChat = lazy(async () => import('pages/management/LiveChat'));
const Roles = lazy(async () => import('pages/management/Roles'));
const Banners = lazy(async () => import('pages/management/Banners'));
const ProductVariants = lazy(async () => import('pages/management/ProductVariants'));
const Coupons = lazy(async () => import('pages/management/Coupons'));
const Contacts = lazy(async () => import('pages/management/Contacts'));
const Carts = lazy(async () => import('pages/management/Carts'));
const AttributeColors = lazy(async () => import('pages/management/AttributeColors'));
const AttributeSizes = lazy(async () => import('pages/management/AttributeSizes'));

const ProductTrash = lazy(async () => import('pages/management/ProductTrash'));
const CategoryTrash = lazy(async () => import('pages/management/CategoryTrash'));
const SupplierTrash = lazy(async () => import('pages/management/SupplierTrash'));
const InventoryTrash = lazy(async () => import('pages/management/InventoryTrash'));
const OrderTrash = lazy(async () => import('pages/management/OrderTrash'));
const UserTrash = lazy(async () => import('pages/management/UserTrash'));
const RoleTrash = lazy(async () => import('pages/management/RoleTrash'));
const BannerTrash = lazy(async () => import('pages/management/BannerTrash'));

const ResetPassword = lazy(async () => import('pages/authentication/ResetPassword'));
const ForgotPassword = lazy(async () => import('pages/authentication/ForgotPassword'));

const routes: RouteObject[] = [
  {
    element: (
      <Suspense fallback={<Splash />}>
        <App />
      </Suspense>
    ),
    children: [
      {
        path: rootPaths.homeRoot,
        element: (
          <MainLayout>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </MainLayout>
        ),
        children: [
          {
            path: paths.home,
            element: <Sales />,
          },
          {
            path: paths.products,
            element: <Products />,
          },
          {
            path: paths.categories,
            element: <Categories />,
          },
          {
            path: paths.inventory,
            element: <Inventory />,
          },
          {
            path: paths.suppliers,
            element: <Suppliers />,
          },
          {
            path: paths.orders,
            element: <Orders />,
          },
          {
            path: paths.users,
            element: <Users />,
          },
          {
            path: paths.chat,
            element: <LiveChat />,
          },
          {
            path: paths.roles,
            element: <Roles />,
          },
          {
            path: paths.banners,
            element: <Banners />,
          },
          {
            path: paths.productVariants,
            element: <ProductVariants />,
          },
          {
            path: paths.coupons,
            element: <Coupons />,
          },
          {
            path: paths.contacts,
            element: <Contacts />,
          },
          {
            path: paths.carts,
            element: <Carts />,
          },
          {
            path: paths.attributeColors,
            element: <AttributeColors />,
          },
          {
            path: paths.attributeSizes,
            element: <AttributeSizes />,
          },
          {
            path: paths.trashProducts,
            element: <ProductTrash />,
          },
          {
            path: paths.trashCategories,
            element: <CategoryTrash />,
          },
          {
            path: paths.trashSuppliers,
            element: <SupplierTrash />,
          },
          {
            path: paths.trashInventory,
            element: <InventoryTrash />,
          },
          {
            path: paths.trashOrders,
            element: <OrderTrash />,
          },
          {
            path: paths.trashUsers,
            element: <UserTrash />,
          },
          {
            path: paths.trashRoles,
            element: <RoleTrash />,
          },
          {
            path: paths.trashBanners,
            element: <BannerTrash />,
          },
        ],
      },
      {
        path: rootPaths.authRoot,
        element: (
          <AuthLayout>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </AuthLayout>
        ),
        children: [
          {
            path: paths.login,
            element: <Login />,
          },
          {
            path: paths.signup,
            element: <SignUp />,
          },
          {
            path: paths.resetPassword,
            element: <ResetPassword />,
          },
          {
            path: paths.forgotPassword,
            element: <ForgotPassword />,
          },
        ],
      },
      {
        path: '*',
        element: <Error404 />,
      },
    ],
  },
];

const router = createBrowserRouter(routes);

export default router;
