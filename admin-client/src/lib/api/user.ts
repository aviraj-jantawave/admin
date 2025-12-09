import axiosClient from "../api";

export interface user {
  id: string;
  first_name: string;
  last_name: string;
  contact: string;
  role: string;
  avatar_url: string;
  bio: string;
  is_live: string;
  is_online: string;
  dob: string;
  village_id: string;
}

export const getStates = async () => {
  const response = await axiosClient.get("/states");
  return response.data;
};

export const getBlocks = async () => {
  const response = await axiosClient.get("/blocks");
  return response.data;
};

export const getDistricts = async () => {
  const response = await axiosClient.get("/districts");
  return response.data;
};

export const getVillages = async () => {
  const response = await axiosClient.get("/villages");
  return response.data;
};

export const getUserStats = async () => {
  console.log("Stats called");
  const response = await axiosClient.get("/admin/stats");
  console.log("Stats respomse", response);
  return response.data;
};

export const getAllUsers = async () => {
  const response = await axiosClient.get("/admin/users-list");
  return response.data;
};
