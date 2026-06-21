import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import TableHOC from "../../components/admin/TableHOC";
import { Skeleton } from "../../components/loader";
import { useAllOrdersQuery } from "../../redux/api/orderAPI";
import { RootState } from "../../redux/store";
import { CustomError } from "../../types/api-types";

interface DataType {
  _id: string;
  user: string;
  amount: number;
  discount: number;
  quantity: number;
  status: string;
}

const AVATAR_COLORS = ["#7c3aed", "#f4752c", "#0f8f71", "#2563eb", "#db2777"];

const getAvatarColor = (name: string) => {
  const code = name
    .trim()
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return AVATAR_COLORS[code % AVATAR_COLORS.length];
};

const UserAvatar = ({ name }: { name: string }) => {
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <span
      className="admin-user-avatar admin-user-avatar--fallback"
      style={{ backgroundColor: getAvatarColor(name) }}
      aria-hidden
    >
      {initial}
    </span>
  );
};

const getStatusLabel = (status: string) =>
  status === "Shipped" ? "Dispatched" : status;

const getStatusClass = (status: string) => {
  if (status === "Processing") return "admin-status-badge--processing";
  if (status === "Dispatched" || status === "Shipped")
    return "admin-status-badge--dispatched";
  return "admin-status-badge--delivered";
};

const Transaction = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);

  const { isLoading, data, isError, error } = useAllOrdersQuery(user?._id!);

  const [rows, setRows] = useState<DataType[]>([]);

  const columns: ColumnDef<DataType>[] = useMemo(
    () => [
      {
        header: "Customer",
        accessorKey: "user",
        cell: ({ row }) => (
          <div className="admin-table-customer">
            <UserAvatar name={row.original.user} />
            <span>{row.original.user}</span>
          </div>
        ),
      },
      {
        header: "Amount",
        accessorKey: "amount",
        cell: ({ row }) => `₹${row.original.amount}`,
      },
      {
        header: "Discount",
        accessorKey: "discount",
      },
      {
        header: "Quantity",
        accessorKey: "quantity",
      },
      {
        header: "Status",
        accessorKey: "status",
        cell: ({ row }) => (
          <span
            className={`admin-status-badge ${getStatusClass(row.original.status)}`}
          >
            {getStatusLabel(row.original.status)}
          </span>
        ),
      },
      {
        header: "Action",
        accessorKey: "_id",
        cell: ({ row }) => (
          <Link
            className="admin-table-action"
            to={`/admin/transaction/${row.original._id}`}
          >
            Manage
          </Link>
        ),
      },
    ],
    []
  );

  if (isError) {
    const err = error as CustomError;
    toast.error(err.data.message);
  }

  useEffect(() => {
    if (data)
      setRows(
        data.orders.map((i) => ({
          _id: i._id,
          user: i.user.name,
          amount: i.total,
          discount: i.discount,
          quantity: i.orderItems.length,
          status: i.status,
        }))
      );
  }, [data]);

  const Table = TableHOC<DataType>(
    columns,
    rows,
    "admin-table-card",
    "Transactions",
    rows.length > 6
  )();

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="admin-table-page">
        {isLoading ? (
          <Skeleton length={20} />
        ) : (
          <>
            <div className="admin-table-page__header">
              <div>
                <h1>Transactions</h1>
                <p>Track and manage customer orders</p>
              </div>
            </div>
            {Table}
          </>
        )}
      </main>
    </div>
  );
};

export default Transaction;
