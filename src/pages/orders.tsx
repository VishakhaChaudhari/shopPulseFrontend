import { useEffect } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { Skeleton } from "../components/loader";
import { useMyOrdersQuery } from "../redux/api/orderAPI";
import { RootState } from "../redux/store";
import { CustomError } from "../types/api-types";
import { Order } from "../types/types";
import { transformImage } from "../utils/features";

const formatOrderId = (id: string) => `#${id.slice(-8).toUpperCase()}`;

const getStatusClass = (status: string) => {
  switch (status) {
    case "Processing":
      return "order-card__status--processing";
    case "Dispatched":
    case "Shipped":
      return "order-card__status--shipped";
    case "Delivered":
      return "order-card__status--delivered";
    default:
      return "order-card__status--processing";
  }
};

const OrderCard = ({ order }: { order: Order }) => {
  const itemCount = order.orderItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const previewItem = order.orderItems[0];

  return (
    <article className="order-card">
      <div className="order-card__header">
        <span className="order-card__id">{formatOrderId(order._id)}</span>
        <span className={`order-card__status ${getStatusClass(order.status)}`}>
          {order.status}
        </span>
      </div>

      <div className="order-card__body">
        {previewItem?.photo && (
          <img
            src={transformImage(previewItem.photo, 200)}
            alt={previewItem.name}
            className="order-card__image"
          />
        )}

        <div className="order-card__info">
          <h3>
            {previewItem?.name}
            {order.orderItems.length > 1 &&
              ` +${order.orderItems.length - 1} more`}
          </h3>
          <p>{itemCount} item{itemCount !== 1 ? "s" : ""} in this order</p>
        </div>
      </div>

      <div className="order-card__meta">
        <div>
          <span>Discount</span>
          <strong>₹{order.discount}</strong>
        </div>
        <div>
          <span>Total</span>
          <strong>₹{order.total}</strong>
        </div>
      </div>
    </article>
  );
};

const Orders = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { isLoading, data, isError, error } = useMyOrdersQuery(user?._id!);

  useEffect(() => {
    if (isError) {
      const err = error as CustomError;
      toast.error(err.data.message);
    }
  }, [isError, error]);

  return (
    <main className="orders-page">
      <h1>My Orders</h1>

      {isLoading ? (
        <div className="orders-grid">
          <Skeleton width="100%" length={4} height="14rem" />
          <Skeleton width="100%" length={4} height="14rem" />
          <Skeleton width="100%" length={4} height="14rem" />
        </div>
      ) : !data?.orders.length ? (
        <p className="orders-empty">You have not placed any orders yet.</p>
      ) : (
        <div className="orders-grid">
          {data.orders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </main>
  );
};

export default Orders;
