import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { FaTrash } from "react-icons/fa";
import { useSelector } from "react-redux";
import AdminSidebar from "../../components/admin/AdminSidebar";
import TableHOC from "../../components/admin/TableHOC";
import { Skeleton } from "../../components/loader";
import {
  useAllUsersQuery,
  useDeleteUserMutation,
} from "../../redux/api/userAPI";
import { RootState } from "../../redux/store";
import { CustomError } from "../../types/api-types";
import { responseToast } from "../../utils/features";

interface DataType {
  _id: string;
  avatar: string;
  name: string;
  email: string;
  gender: string;
  role: string;
}

const AVATAR_COLORS = ["#7c3aed", "#f4752c", "#0f8f71", "#2563eb", "#db2777"];

const getAvatarColor = (name: string) => {
  const code = name
    .trim()
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return AVATAR_COLORS[code % AVATAR_COLORS.length];
};

const isPlaceholderAvatar = (src: string) =>
  !src ||
  /placeholder|dummyimage|placehold\.it|via\.placeholder/i.test(src);

const UserAvatar = ({ name, src }: { name: string; src: string }) => {
  const [hasError, setHasError] = useState(isPlaceholderAvatar(src));
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  if (hasError) {
    return (
      <span
        className="admin-user-avatar admin-user-avatar--fallback"
        style={{ backgroundColor: getAvatarColor(name) }}
        aria-hidden
      >
        {initial}
      </span>
    );
  }

  return (
    <img
      className="admin-user-avatar"
      src={src}
      alt={name}
      onError={() => setHasError(true)}
    />
  );
};

const Customers = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);

  const { isLoading, data, isError, error } = useAllUsersQuery(user?._id!);

  const [rows, setRows] = useState<DataType[]>([]);

  const [deleteUser] = useDeleteUserMutation();

  const deleteHandler = useCallback(
    async (userId: string) => {
      const res = await deleteUser({ userId, adminUserId: user?._id! });
      responseToast(res, null, "");
    },
    [deleteUser, user?._id]
  );

  const columns: ColumnDef<DataType>[] = useMemo(
    () => [
      {
        header: "Avatar",
        accessorKey: "avatar",
        cell: ({ row }) => (
          <UserAvatar name={row.original.name} src={row.original.avatar} />
        ),
      },
      {
        header: "Name",
        accessorKey: "name",
      },
      {
        header: "Gender",
        accessorKey: "gender",
        cell: ({ row }) => (
          <span className="admin-table-text-capitalize">
            {row.original.gender}
          </span>
        ),
      },
      {
        header: "Email",
        accessorKey: "email",
      },
      {
        header: "Role",
        accessorKey: "role",
        cell: ({ row }) => (
          <span
            className={`admin-role-badge admin-role-badge--${row.original.role}`}
          >
            {row.original.role}
          </span>
        ),
      },
      {
        header: "Action",
        accessorKey: "_id",
        cell: ({ row }) => (
          <button
            type="button"
            className="admin-table-delete-btn"
            onClick={() => deleteHandler(row.original._id)}
            aria-label={`Delete ${row.original.name}`}
          >
            <FaTrash />
          </button>
        ),
      },
    ],
    [deleteHandler]
  );

  if (isError) {
    const err = error as CustomError;
    toast.error(err.data.message);
  }

  useEffect(() => {
    if (data)
      setRows(
        data.users.map((i) => ({
          _id: i._id,
          avatar: i.photo || "",
          name: i.name,
          email: i.email,
          gender: i.gender,
          role: i.role,
        }))
      );
  }, [data]);

  const Table = TableHOC<DataType>(
    columns,
    rows,
    "admin-table-card",
    "Customers",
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
                <h1>Customers</h1>
                <p>View and manage registered users</p>
              </div>
            </div>
            {Table}
          </>
        )}
      </main>
    </div>
  );
};

export default Customers;
