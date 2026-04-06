import axios from "axios";

const Api = "http://localhost:3001";

export const register = (data) => axios.post(Api + "/register", data);
export const login = (data) => axios.post(Api + "/login", data);
export const createRoom = (data) => axios.post(Api + "/create-room",data);