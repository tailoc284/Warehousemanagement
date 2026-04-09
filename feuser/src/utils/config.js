const config = {
  API_BASE_URL: "http://localhost:5175/api",
  IMAGE_URL: "http://localhost:5175/uploads",
};

export const formatImageUrl = (path) => {
  if (!path || path.includes("example.com")) return "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80";
  if (path.startsWith("http") || path.startsWith("data:")) return path;
  if (path.startsWith("/")) return `http://localhost:5175${path}`; 
  // Clean up 'uploads/' if it exists in the path
  const cleanPath = path.replace(/^uploads\//, "").replace(/^\\uploads\\/, "");
  return `${config.IMAGE_URL}/${cleanPath}`; 
};

export default config;
