import { Suspense, lazy, useEffect, useMemo } from "react";
import { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
} from "react-router-dom";
import Footer from "./components/footer";
import Header from "./components/header";
import Loader, { LoaderLayout } from "./components/loader";
import ProtectedRoute from "./components/protected-route";
import { authSuccess, userNotExist } from "./redux/reducer/userReducer";
import type { RootState } from "./redux/store";
import { decodeUserFromToken, getStoredToken } from "./utils/auth";

const Home = lazy(() => import("./pages/home"));
const Search = lazy(() => import("./pages/search"));
const ProductDetails = lazy(() => import("./pages/product-details"));
const Cart = lazy(() => import("./pages/cart"));
const Shipping = lazy(() => import("./pages/shipping"));
const Login = lazy(() => import("./pages/login"));
const ResetPassword = lazy(() => import("./pages/reset-password"));
const Orders = lazy(() => import("./pages/orders"));
const OrderDetails = lazy(() => import("./pages/order-details"));
const NotFound = lazy(() => import("./pages/not-found"));
const Checkout = lazy(() => import("./pages/checkout"));
const Dashboard = lazy(() => import("./pages/admin/dashboard"));
const Products = lazy(() => import("./pages/admin/products"));
const Customers = lazy(() => import("./pages/admin/customers"));
const Transaction = lazy(() => import("./pages/admin/transaction"));
const Discount = lazy(() => import("./pages/admin/discount"));
const Coupon = lazy(() => import("./pages/admin/coupon"));
const NewProduct = lazy(() => import("./pages/admin/management/newproduct"));
const ProductManagement = lazy(
  () => import("./pages/admin/management/productmanagement")
);
const TransactionManagement = lazy(
  () => import("./pages/admin/management/transactionmanagement")
);
const DiscountManagement = lazy(
  () => import("./pages/admin/management/discountmanagement")
);
const NewDiscount = lazy(() => import("./pages/admin/management/newdiscount"));

const AppLayout = ({
  user,
}: {
  user: RootState["userReducer"]["user"];
}) => {
  return (
    <div className="app-layout">
      <Header user={user} />
      <main className="app-main">
        <Suspense fallback={<LoaderLayout />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Toaster position="bottom-center" />
    </div>
  );
};

const App = () => {
  const { user, loading } = useSelector(
    (state: RootState) => state.userReducer
  );

  const dispatch = useDispatch();

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = token ? decodeUserFromToken(token) : null;

    if (token && storedUser) {
      dispatch(authSuccess({ user: storedUser, token }));
    } else {
      dispatch(userNotExist());
    }
  }, [dispatch]);

  const adminGuard = user?.role === "admin" ? true : false;

  const router = useMemo(
    () =>
      createBrowserRouter([
        {
          path: "/",
          element: <AppLayout user={user} />,
          children: [
            { index: true, element: user ? <Home /> : <Login /> },
            { path: "search", element: <Search /> },
            { path: "product/:id", element: <ProductDetails /> },
            { path: "cart", element: <Cart /> },
            {
              path: "login",
              element: (
                <ProtectedRoute isAuthenticated={user ? false : true}>
                  <Login />
                </ProtectedRoute>
              ),
            },
            { path: "reset-password", element: <ResetPassword /> },
            { path: "reset-password/:token", element: <ResetPassword /> },
            {
              path: "shipping",
              element: (
                <ProtectedRoute isAuthenticated={user ? true : false}>
                  <Shipping />
                </ProtectedRoute>
              ),
            },
            {
              path: "orders",
              element: (
                <ProtectedRoute isAuthenticated={user ? true : false}>
                  <Orders />
                </ProtectedRoute>
              ),
            },
            {
              path: "order/:id",
              element: (
                <ProtectedRoute isAuthenticated={user ? true : false}>
                  <OrderDetails />
                </ProtectedRoute>
              ),
            },
            {
              path: "pay",
              element: (
                <ProtectedRoute isAuthenticated={user ? true : false}>
                  <Checkout />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/dashboard",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <Dashboard />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/product",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <Products />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/customer",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <Customers />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/transaction",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <Transaction />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/discount",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <Discount />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/coupon",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <Coupon />
                </ProtectedRoute>
              ),
            },
           
            {
              path: "admin/product/new",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <NewProduct />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/product/:id",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <ProductManagement />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/transaction/:id",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <TransactionManagement />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/discount/new",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <NewDiscount />
                </ProtectedRoute>
              ),
            },
            {
              path: "admin/discount/:id",
              element: (
                <ProtectedRoute
                  isAuthenticated={true}
                  adminOnly={true}
                  admin={adminGuard}
                >
                  <DiscountManagement />
                </ProtectedRoute>
              ),
            },
            { path: "*", element: <NotFound /> },
          ],
        },
      ]),
            [adminGuard, user]
  );

  return loading ? <Loader /> : <RouterProvider router={router} />;
};

export default App;
