import { FaChevronLeft, FaTrash } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import { Skeleton } from "../../../components/loader";
import {
  useDeleteOrderMutation,
  useOrderDetailsQuery,
  useUpdateOrderMutation,
} from "../../../redux/api/orderAPI";
import { RootState } from "../../../redux/store";
import { Order, OrderItem } from "../../../types/types";
import { responseToast, transformImage } from "../../../utils/features";

const defaultData: Order = {
  shippingInfo: {
    address: "",
    city: "",
    state: "",
    country: "",
    pinCode: "",
  },
  status: "",
  subtotal: 0,
  discount: 0,
  shippingCharges: 0,
  tax: 0,
  total: 0,
  orderItems: [],
  user: { name: "", _id: "" },
  _id: "",
};

const getStatusLabel = (status: string) =>
  status === "Shipped" ? "Dispatched" : status;

const getStatusClass = (status: string) => {
  if (status === "Processing") return "admin-status-badge--processing";
  if (status === "Dispatched" || status === "Shipped")
    return "admin-status-badge--dispatched";
  return "admin-status-badge--delivered";
};

const getStatusActionLabel = (status: string) => {
  if (status === "Processing") return "Update Status to Dispatched";
  if (status === "Dispatched" || status === "Shipped")
    return "Update Status to Delivered";
  return null;
};

const TransactionManagement = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);

  const params = useParams();
  const navigate = useNavigate();

  const { isLoading, data, isError } = useOrderDetailsQuery(params.id!);

  const {
    shippingInfo: { address, city, state, country, pinCode },
    orderItems,
    user: { name },
    status,
    tax,
    subtotal,
    total,
    discount,
    shippingCharges,
  } = data?.order || defaultData;

  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();
  const [deleteOrder, { isLoading: isDeleting }] = useDeleteOrderMutation();

  const statusActionLabel = getStatusActionLabel(status);

  const updateHandler = async () => {
    const res = await updateOrder({
      userId: user?._id!,
      orderId: data?.order._id!,
    });
    responseToast(res, navigate, "/admin/transaction");
  };

  const deleteHandler = async () => {
    const res = await deleteOrder({
      userId: user?._id!,
      orderId: data?.order._id!,
    });
    responseToast(res, navigate, "/admin/transaction");
  };

  if (isError) return <Navigate to={"/404"} />;

  const isBusy = isUpdating || isDeleting;

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="admin-form-page admin-transaction-manage">
        {isLoading ? (
          <Skeleton length={20} />
        ) : (
          <>
            <div className="admin-form-page__header">
              <div>
                <h1>
                  <Link to="/admin/transaction" className="back-arrow-link" aria-label="Go back">
                    <FaChevronLeft />
                  </Link>
                  Order Details
                </h1>
                <p>View customer order and update status</p>
              </div>
              <div className="admin-form-page__actions">
                <button
                  type="button"
                  className="admin-form-page__delete-btn"
                  onClick={deleteHandler}
                  disabled={isBusy}
                >
                  <FaTrash />
                  Delete
                </button>
              </div>
            </div>

            <div className="admin-transaction-manage__content">
              <article className="admin-transaction-manage__card admin-transaction-manage__card--items">
                <section className="admin-transaction-manage__items">
                  <h2>Order Items</h2>
                  <div className="admin-transaction-manage__items-list">
                    {orderItems.map((item) => (
                      <ProductCard key={item._id} {...item} />
                    ))}
                  </div>
                </section>
              </article>

              <article className="admin-transaction-manage__card">
                <div className="admin-transaction-manage__details-grid">
                  <section className="admin-transaction-manage__info">
                    <h2>Order Info</h2>

                    <div className="admin-transaction-manage__block">
                      <h3>Customer</h3>
                      <p className="admin-transaction-manage__label">Name</p>
                      <p>{name}</p>
                      <p className="admin-transaction-manage__label">Address</p>
                      <p>{`${address}, ${city}, ${state}, ${country} ${pinCode}`}</p>
                    </div>

                    <div className="admin-transaction-manage__block admin-transaction-manage__block--status">
                      <h3>Status</h3>
                      <span
                        className={`admin-status-badge ${getStatusClass(status)}`}
                      >
                        {getStatusLabel(status)}
                      </span>
                    </div>
                  </section>

                  <section className="admin-transaction-manage__amount">
                    <h2>Amount</h2>
                    <div className="admin-transaction-manage__row">
                      <span>Subtotal</span>
                      <span>₹{subtotal}</span>
                    </div>
                    <div className="admin-transaction-manage__row">
                      <span>Shipping</span>
                      <span>₹{shippingCharges}</span>
                    </div>
                    <div className="admin-transaction-manage__row">
                      <span>Tax</span>
                      <span>₹{tax}</span>
                    </div>
                    <div className="admin-transaction-manage__row">
                      <span>Discount</span>
                      <span>₹{discount}</span>
                    </div>
                    <div className="admin-transaction-manage__row admin-transaction-manage__row--total">
                      <span>Total</span>
                      <span>₹{total}</span>
                    </div>
                  </section>
                </div>
              </article>

              {statusActionLabel && (
                <div className="admin-transaction-manage__actions">
                  <button
                    type="button"
                    className="admin-transaction-manage__process-btn"
                    onClick={updateHandler}
                    disabled={isBusy}
                  >
                    {isUpdating ? "Updating..." : statusActionLabel}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

const ProductCard = ({
  name,
  photo,
  price,
  quantity,
  productId,
}: OrderItem) => (
  <div className="transaction-product-card">
    <img src={transformImage(photo)} alt={name} />
    <div className="transaction-product-card__body">
      <div className="transaction-product-card__field">
        <span className="transaction-product-card__label">Name of product:</span>
        <Link to={`/product/${productId}`}>{name}</Link>
      </div>
      <div className="transaction-product-card__field">
        <span className="transaction-product-card__label">Price with quantity:</span>
        <span>₹{price} × {quantity}</span>
      </div>
      <div className="transaction-product-card__field">
        <span className="transaction-product-card__label">Total price:</span>
        <strong>₹{price * quantity}</strong>
      </div>
    </div>
  </div>
);

export default TransactionManagement;
