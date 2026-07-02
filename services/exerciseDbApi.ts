import axios from 'axios';

const API_KEY = process.env.EXPO_PUBLIC_RAPIDAPI_KEY;
const API_HOST = process.env.EXPO_PUBLIC_RAPIDAPI_HOST;

const api = axios.create({
  baseURL: 'https://exercisedb.p.rapidapi.com',
  headers: {
    'X-RapidAPI-Key': API_KEY,
    'X-RapidAPI-Host': API_HOST,
  },
});

export const getBodyParts = async () => {
  try {
    const response = await api.get('/exercises/bodyPartList');
    return response.data;
  } catch (error) {
    console.error('Error fetching body parts:', error);
    throw error;
  }
};

export const getExercisesByBodyPart = async (bodyPart: string) => {
  try {
    const response = await api.get(`/exercises/bodyPart/${bodyPart}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching exercises for ${bodyPart}:`, error);
    throw error;
  }
};

export const getExerciseById = async (id: string) => {
  try {
    const response = await api.get(`/exercises/exercise/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching exercise ${id}:`, error);
    throw error;
  }
};

export const getAllExercises = async (limit = 10) => {
    try {
      const response = await api.get(`/exercises?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching all exercises:', error);
      throw error;
    }
};
