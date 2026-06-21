import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { FaPlus } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import TableHOC from "../../components/admin/TableHOC";
import { Skeleton } from "../../components/loader";
import { useAllCouponsQuery } from "../../redux/api/discountAPI";
import { RootState } from "../../redux/store";
import { CustomError } from "../../types/api-types";

interface DataType {
  code: string;
  amount: number;
  _id: string;
}

const Discount = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);

  const { isLoading, data, isError, error } = useAllCouponsQuery(user?._id!, {
    skip: !user?._id,
  });

  const [rows, setRows] = useState<DataType[]>([]);

  const columns: ColumnDef<DataType>[] = useMemo(
    () => [
      {
        header: "Code",
        accessorKey: "code",
      },
      {
        header: "Amount",
        accessorKey: "amount",
        cell: ({ row }) => `₹${row.original.amount}`,
      },
      {
        header: "Action",
        accessorKey: "_id",
        cell: ({ row }) => (
          <Link
            className="admin-table-action"
            to={`/admin/discount/${row.original._id}`}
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
    toast.error(err.data?.message || "Failed to load discounts");
  }

  useEffect(() => {
    if (data)
      setRows(
        data.coupons.map((i) => ({
          _id: i._id,
          code: i.code,
          amount: i.amount,
        }))
      );
  }, [data]);

  const Table = TableHOC<DataType>(
    columns,
    rows,
    "admin-table-card",
    "Discounts",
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
                <h1>Discounts</h1>
                <p>Create and manage coupon codes</p>
              </div>
              <Link
                to="/admin/discount/new"
                className="admin-table-page__add-btn"
                aria-label="Add Discount"
              >
                <FaPlus />
                <span>Add Discount</span>
              </Link>
            </div>
            {Table}
          </>
        )}
      </main>
    </div>
  );
};

export default Discount;
