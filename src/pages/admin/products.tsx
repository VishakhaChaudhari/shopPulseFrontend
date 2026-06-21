import { useEffect, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { FaPlus } from "react-icons/fa";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import TableHOC from "../../components/admin/TableHOC";
import { Skeleton } from "../../components/loader";
import { useAllProductsQuery } from "../../redux/api/productAPI";
import { RootState } from "../../redux/store";
import { CustomError } from "../../types/api-types";

interface DataType {
  _id: string;
  photo: string;
  name: string;
  price: number;
  stock: number;
}

const columns: ColumnDef<DataType>[] = [
  {
    header: "Photo",
    accessorKey: "photo",
    cell: ({ row }) => (
      <img src={row.original.photo} alt={row.original.name} />
    ),
  },
  {
    header: "Name",
    accessorKey: "name",
  },
  {
    header: "Price",
    accessorKey: "price",
  },
  {
    header: "Stock",
    accessorKey: "stock",
  },
  {
    header: "Action",
    accessorKey: "_id",
    cell: ({ row }) => (
      <Link
        className="admin-table-action"
        to={`/admin/product/${row.original._id}`}
      >
        Manage
      </Link>
    ),
  },
];

const Products = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);

  const { isLoading, isError, error, data } = useAllProductsQuery(user?._id!);

  const [rows, setRows] = useState<DataType[]>([]);

  if (isError) {
    const err = error as CustomError;
    toast.error(err.data.message);
  }

  useEffect(() => {
    if (data)
      setRows(
        data.products.map((i) => ({
          _id: i._id,
          photo: i.photos?.[0]?.url || "",
          name: i.name,
          price: i.price,
          stock: i.stock,
        }))
      );
  }, [data]);

  const Table = TableHOC<DataType>(
    columns,
    rows,
    "admin-table-card",
    "Products",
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
                <h1>Products</h1>
                <p>Manage your store inventory and listings</p>
              </div>
              <Link to="/admin/product/new" className="admin-table-page__add-btn" aria-label="Add Product">
                <FaPlus />
                <span>Add Product</span>
              </Link>
            </div>
            {Table}
          </>
        )}
      </main>
    </div>
  );
};

export default Products;
