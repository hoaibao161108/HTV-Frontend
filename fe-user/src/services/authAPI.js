import axios from "./axiosInstance";

export const AuthAPI = {
  register: (data) => axios.post("/auth/register", data),
  login: (data) => axios.post("http://localhost:8080/api/users/login", data),
  getProfile: () => axios.get("/auth/profile"),
};