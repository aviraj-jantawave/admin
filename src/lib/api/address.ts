import axiosClient from "../api";

export const uploadAddressJson = async (jsonData: Record<string, any>) => {
  const response = await axiosClient.post("/admin/address-uploads", jsonData);
  return response.data;
};

export const deleteAddressItem = async (type: string, id: string | number) => {
  const response = await axiosClient.delete(`/admin/address/${type}/${id}`);
  return response.data;
};
