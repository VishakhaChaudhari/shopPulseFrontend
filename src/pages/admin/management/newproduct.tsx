import { useFileHandler } from "6pp";

import { FormEvent, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { RiSparklingFill } from "react-icons/ri";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import FilterSelect from "../../../components/filter-select";
import {
  useCategoriesQuery,
  useGenerateDescriptionMutation,
  useGenerateImageMutation,
  useNewProductMutation,
} from "../../../redux/api/productAPI";
import { RootState } from "../../../redux/store";

import {
  numberInputValue,
  parseNumberInput,
  responseToast,
} from "../../../utils/features";
import { renderFormattedDescription } from "../../../utils/format";


const NewProduct = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [keywords, setKeywords] = useState<string>("");
  const [imagePrompt, setImagePrompt] = useState<string>("");
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>("");

  const [name, setName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [price, setPrice] = useState<number>(1000);
  const [stock, setStock] = useState<number>(1);
  const [description, setDescription] = useState<string>("");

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

  const [newProduct] = useNewProductMutation();
  const [generateDescription, { isLoading: isGenerating }] =
    useGenerateDescriptionMutation();
  const [generateImage, { isLoading: isGeneratingImage }] =
    useGenerateImageMutation();
  const navigate = useNavigate();

  const photos = useFileHandler("multiple", 10, 5);

  const generateHandler = async () => {
    const trimmed = keywords.trim();

    if (!trimmed) {
      toast.error("Please describe your product first");
      return;
    }

    try {
      const res = await generateDescription({ keywords: trimmed }).unwrap();

      if (res.success) {
        setDescription(res.description);
        toast.success("Description generated successfully");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  const generateImageHandler = async () => {
    const trimmed = imagePrompt.trim();

    if (!trimmed) {
      toast.error("Please describe your image first");
      return;
    }

    try {
      const res = await generateImage({ description: trimmed }).unwrap();

      if (res.success) {
        setGeneratedImageUrl(res.image.url);
        toast.success("Image generated successfully");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  const downloadImageHandler = async () => {
    if (!generatedImageUrl) return;
    try {
      const response = await fetch(generatedImageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "ai-generated-product.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      toast.success("Image download started");
    } catch (error) {
      console.error("Download failed, trying fallback...", error);
      const link = document.createElement("a");
      link.href = generatedImageUrl;
      link.target = "_blank";
      link.download = "ai-generated-product.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (!name || !price || stock < 0 || !category) return;

      if (!photos.file || photos.file.length === 0) return;

      const formData = new FormData();

      formData.set("name", name);
      formData.set("description", description);
      formData.set("price", price.toString());
      formData.set("stock", stock.toString());

      formData.set("category", category);

      photos.file.forEach((file) => {
        formData.append("photos", file);
      });

      const res = await newProduct({ id: user?._id!, formData });

      responseToast(res, navigate, "/admin/product");
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="product-management new-product-management">
        <div className="new-product-management__layout">
          <article className="new-product-management__card">
            <form onSubmit={submitHandler}>
              <h2>New Product</h2>

              <div className="form-group">
                <label>Name</label>
                <input
                  required
                  type="text"
                  placeholder="Product Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group textarea-group">
                <label>Description</label>
                <textarea
                  required
                  placeholder="Enter product description here..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                {description && (
                  <div className="description-preview">
                    <label>Description Preview</label>
                    <div className="description-preview-content">
                      {renderFormattedDescription(description)}
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Category</label>
                {loadingCategories ? (
                  <p className="form-group__hint">Loading categories...</p>
                ) : (
                  <FilterSelect
                    value={category}
                    options={categoryOptions}
                    placeholder="Select category"
                    onChange={setCategory}
                  />
                )}
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label>Price (₹)</label>
                  <input
                    required
                    type="number"
                    placeholder="Price"
                    value={numberInputValue(price)}
                    onChange={(e) => setPrice(parseNumberInput(e.target.value))}
                  />
                </div>
                <div className="form-group half">
                  <label>Stock</label>
                  <input
                    required
                    type="number"
                    placeholder="Stock"
                    value={numberInputValue(stock)}
                    onChange={(e) => setStock(parseNumberInput(e.target.value))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Photos</label>
                <input
                  required={photos.preview.length === 0}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={photos.changeHandler}
                  className="file-input"
                />
              </div>

              {photos.error && <p className="error-message">{photos.error}</p>}

              {photos.preview && photos.preview.length > 0 && (
                <div className="image-previews-container">
                  <label>Selected Photos ({photos.preview.length})</label>
                  <div className="image-previews">
                    {photos.preview.map((img, i) => (
                      <img key={i} src={img} alt="New Image Preview" />
                    ))}
                  </div>
                </div>
              )}

              <button disabled={isLoading} type="submit" className="submit-btn">
                {isLoading ? "Creating..." : "Create Product"}
              </button>
            </form>
          </article>

          <div className="new-product-management__sidebar">
            <aside className="new-product-management__ai-card">
              <div className="new-product-management__ai-header">
                <span className="new-product-management__ai-badge">
                  <RiSparklingFill />
                  AI
                </span>
                <h3>Generate Description</h3>
                <p>
                  Describe your product in a few keywords and we will write a
                  polished description for you.
                </p>
              </div>

              <div className="form-group textarea-group">
                <label>Describe your product</label>
                <textarea
                  placeholder="e.g. wireless headphones, noise canceling, 40 hour battery"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  rows={5}
                />
              </div>

              <button
                type="button"
                className="new-product-management__generate-btn"
                onClick={generateHandler}
                disabled={isGenerating}
              >
                {isGenerating ? "Generating..." : "Generate Description"}
              </button>

              <p className="new-product-management__ai-hint">
                The generated text will appear in the Description field on the
                left. You can edit it before creating the product.
              </p>
            </aside>

            <aside className="new-product-management__ai-card" style={{ position: "static" }}>
              <div className="new-product-management__ai-header">
                <span className="new-product-management__ai-badge">
                  <RiSparklingFill />
                  AI
                </span>
                <h3>Generate Product Image</h3>
                <p>
                  Describe your image in a few keywords and we will generate a high-quality product photo.
                </p>
              </div>

              <div className="form-group textarea-group">
                <label>Describe your image</label>
                <textarea
                  placeholder="e.g. Professional product photo of wireless black headphones on white background"
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  rows={4}
                />
              </div>

              <button
                type="button"
                className="new-product-management__generate-btn"
                onClick={generateImageHandler}
                disabled={isGeneratingImage}
              >
                {isGeneratingImage ? "Generating Image..." : "Generate Image"}
              </button>

              {generatedImageUrl && (
                <div className="ai-image-preview-container" style={{ marginTop: "1rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", width: "100%", boxSizing: "border-box" }}>
                  <img
                    src={generatedImageUrl}
                    alt="Generated Product"
                    style={{ width: "100%", maxHeight: "200px", objectFit: "contain", borderRadius: "6px", border: "1px solid rgba(0,0,0,0.1)", backgroundColor: "#f7fafc", boxSizing: "border-box" }}
                  />
                  <button
                    type="button"
                    onClick={downloadImageHandler}
                    className="new-product-management__generate-btn"
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", width: "100%" }}
                  >
                    Download Image
                  </button>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NewProduct;
