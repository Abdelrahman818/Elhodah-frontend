export const isDemoMode = process.env.NEXT_PUBLIC_ENV === "demo";

export const getDemoImageSrc = (image) => {
  const src = Array.isArray(image) ? image[0] : image;
  return src || "/hero.png";
};

export const fetchDemoProducts = async () => {
  const response = await fetch("/demo/products.json");
  const json = await response.json();
  return json.data || [];
};

export const fetchDemoCategories = async () => {
  const response = await fetch("/demo/categories.json");
  const json = await response.json();
  return json.data || [];
};

export const fetchDemoFeaturedProducts = async () => {
  const products = await fetchDemoProducts();
  return products.filter((product) => product.isFeatured);
};

export const fetchDemoProduct = async (id) => {
  const products = await fetchDemoProducts();
  return products.find((product) => product._id === id) || null;
};
