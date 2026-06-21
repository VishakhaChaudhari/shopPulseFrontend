import { useFileHandler } from "6pp";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { FaChevronLeft, FaTrash } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import FilterSelect from "../../../components/filter-select";
import { Skeleton } from "../../../components/loader";
import {
  useCategoriesQuery,
  useDeleteProductMutation,
  useProductDetailsQuery,
  useUpdateProductMutation,
} from "../../../redux/api/productAPI";
import { RootState } from "../../../redux/store";
import {
  numberInputValue,
  parseNumberInput,
  responseToast,
  transformImage,
} from "../../../utils/features";
import { renderFormattedDescription } from "../../../utils/format";


const Productmanagement = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);

  const params = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useProductDetailsQuery(params.id!);

  const { data: categoriesData, isLoading: loadingCategories } =
    useCategoriesQuery("");

  const categoryOptions = useMemo(
    () =>
      categoriesData?.categories.map((item) => ({
        value: item._id,
        label: item.name,
      })) ?? [],
    [categoriesData]
  );

  const { price, photos, name, stock, category, description } =
    data?.product || {
      photos: [],
      category: "",
      name: "",
      stock: 0,
      price: 0,
      description: "",
    };

  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [priceUpdate, setPriceUpdate] = useState<number>(price);
  const [stockUpdate, setStockUpdate] = useState<number>(stock);
  const [nameUpdate, setNameUpdate] = useState<string>(name);
  const [categoryUpdate, setCategoryUpdate] = useState<string>(category);
  const [descriptionUpdate, setDescriptionUpdate] =
    useState<string>(description);

  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const photosFiles = useFileHandler("multiple", 10, 5);

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setBtnLoading(true);
    try {
      const formData = new FormData();

      if (nameUpdate) formData.set("name", nameUpdate);
      if (descriptionUpdate) formData.set("description", descriptionUpdate);
      if (priceUpdate) formData.set("price", priceUpdate.toString());
      if (stockUpdate !== undefined)
        formData.set("stock", stockUpdate.toString());

      if (categoryUpdate) formData.set("category", categoryUpdate);

      if (photosFiles.file && photosFiles.file.length > 0) {
        photosFiles.file.forEach((file) => {
          formData.append("photos", file);
        });
      }

      const res = await updateProduct({
        formData,
        userId: user?._id!,
        productId: data?.product._id!,
      });

      responseToast(res, navigate, "/admin/product");
    } catch (error) {
      console.log(error);
    } finally {
      setBtnLoading(false);
    }
  };

  const deleteHandler = async () => {
    const res = await deleteProduct({
      userId: user?._id!,
      productId: data?.product._id!,
    });

    responseToast(res, navigate, "/admin/product");
  };

  useEffect(() => {
    if (data) {
      setNameUpdate(data.product.name);
      setPriceUpdate(data.product.price);
      setStockUpdate(data.product.stock);
      setCategoryUpdate(data.product.category);
      setDescriptionUpdate(data.product.description);
    }
  }, [data]);

  if (isError) return <Navigate to={"/404"} />;

  const isBusy = btnLoading || isUpdating || isDeleting;

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="admin-form-page admin-product-manage">
        {isLoading ? (
          <Skeleton length={20} />
        ) : (
          <>
            <div className="admin-form-page__header">
              <div>
                <h1>
                  <Link to="/admin/product" className="back-arrow-link" aria-label="Go back">
                    <FaChevronLeft />
                  </Link>
                  Manage Product
                </h1>
                <p>Update product details and inventory</p>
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

            <div className="admin-product-manage__layout">
              <aside className="admin-product-manage__preview">
                {photos[0]?.url ? (
                  <img
                    src={transformImage(photos[0].url)}
                    alt={name}
                  />
                ) : (
                  <div className="admin-product-manage__preview-placeholder">
                    No image
                  </div>
                )}
                <h3>{name}</h3>
                <p className="admin-product-manage__price">₹{price}</p>
                <span
                  className={`admin-product-manage__stock ${
                    stock > 0 ? "in-stock" : "out-of-stock"
                  }`}
                >
                  {stock > 0 ? `${stock} in stock` : "Out of stock"}
                </span>
              </aside>

              <article className="admin-form-card admin-product-manage__form">
                <form onSubmit={submitHandler}>
                  <h2>Product Details</h2>

                  <div className="form-group">
                    <label htmlFor="product-name">Name</label>
                    <input
                      id="product-name"
                      required
                      type="text"
                      placeholder="Product name"
                      value={nameUpdate}
                      onChange={(e) => setNameUpdate(e.target.value)}
                    />
                  </div>

                   <div className="form-group textarea-group">
                     <label htmlFor="product-description">Description</label>
                     <textarea
                       id="product-description"
                       required
                       placeholder="Enter product description..."
                       value={descriptionUpdate}
                       onChange={(e) => setDescriptionUpdate(e.target.value)}
                     />
                     {descriptionUpdate && (
                       <div className="description-preview">
                         <label>Description Preview</label>
                         <div className="description-preview-content">
                           {renderFormattedDescription(descriptionUpdate)}
                         </div>
                       </div>
                     )}
                   </div>

                  <div className="form-row">
                    <div className="form-group half">
                      <label htmlFor="product-price">Price (₹)</label>
                      <input
                        id="product-price"
                        required
                        type="number"
                        min={0}
                        placeholder="Price"
                        value={numberInputValue(priceUpdate)}
                        onChange={(e) =>
                          setPriceUpdate(parseNumberInput(e.target.value))
                        }
                      />
                    </div>
                    <div className="form-group half">
                      <label htmlFor="product-stock">Stock</label>
                      <input
                        id="product-stock"
                        required
                        type="number"
                        min={0}
                        placeholder="Stock"
                        value={numberInputValue(stockUpdate)}
                        onChange={(e) =>
                          setStockUpdate(parseNumberInput(e.target.value))
                        }
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="product-category">Category</label>
                    {loadingCategories ? (
                      <p className="form-group__hint">Loading categories...</p>
                    ) : (
                      <FilterSelect
                        value={categoryUpdate}
                        options={categoryOptions}
                        placeholder="Select category"
                        onChange={setCategoryUpdate}
                      />
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="product-photos">Photos</label>
                    <input
                      id="product-photos"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={photosFiles.changeHandler}
                      className="file-input"
                    />
                  </div>

                  {photosFiles.error && (
                    <p className="error-message">{photosFiles.error}</p>
                  )}

                  {photosFiles.preview && photosFiles.preview.length > 0 && (
                    <div className="image-previews-container">
                      <label>New Photos ({photosFiles.preview.length})</label>
                      <div className="image-previews">
                        {photosFiles.preview.map((img, i) => (
                          <img key={i} src={img} alt="New upload preview" />
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    className="submit-btn"
                    disabled={isBusy}
                    type="submit"
                  >
                    {isBusy ? "Updating..." : "Update Product"}
                  </button>
                </form>
              </article>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Productmanagement;
