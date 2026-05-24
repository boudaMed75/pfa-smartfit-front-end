import api from "./api";

export const getExercises = async () => {
 const res = await api.get("/exercises");
 return res.data;
};

export const getExercise = async (id) => {
 const res = await api.get("/exercises/" + id);
 return res.data;
};