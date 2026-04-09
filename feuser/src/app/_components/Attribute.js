const apiAttribute = {
  getAll: async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/attribute");
      const data = await res.json();
      if (data.status) return data.data;
      return [];
    } catch (error) {
      console.error("Lỗi tải attribute:", error);
      return [];
    }
  },

  getByProductId: async (productId) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/attribute/${productId}`);
      const data = await res.json();
      if (data.status) return data.data;
      return [];
    } catch (error) {
      console.error("Lỗi tải attribute theo product:", error);
      return [];
    }
  },
};

export default apiAttribute;
