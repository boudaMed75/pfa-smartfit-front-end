from fastapi import FastAPI
import joblib
import pandas as pd
import requests

app = FastAPI()

# 🔹 Charger modèle
model = joblib.load("model.pkl")

# ⚠️ IMPORTANT : adapter selon ton entraînement
MODEL_COLUMNS = [
    "Age", "Gender", "Weight (kg)", "Height (m)", "BMI",
    "Experience_Level", "Session_Duration (hours)",
    "Workout_Type_Cardio",
    "Workout_Type_HIIT",
    "Workout_Type_Strength",
    "Workout_Type_Yoga"
]

# 🔹 Mapping programme
def choose_program(calories):
    if calories < 200:
        return "Cardio"
    elif calories < 400:
        return "Full Body"
    else:
        return "HIIT"

# 🔹 API exercices (ExerciseDB)
def get_exercises(program):
    try:
        url = "https://exercisedb.p.rapidapi.com/exercises"

        headers = {
            "X-RapidAPI-Key": "YOUR_API_KEY",  # 🔥 remplace ici
            "X-RapidAPI-Host": "exercisedb.p.rapidapi.com"
        }

        response = requests.get(url, headers=headers)
        data = response.json()

        # filtrer selon type
        exercises = []
        for ex in data:
            if program.lower() in ex["bodyPart"].lower():
                exercises.append(ex["name"])

        return exercises[:5]

    except:
        return ["Push-up", "Squat", "Plank"]

# 🔹 ROUTE TEST
@app.get("/")
def home():
    return {"message": "API Fitness OK 🚀"}

# 🔹 ROUTE PRINCIPALE
@app.post("/recommend")
def recommend(data: dict):

    # 🔹 Préparer données utilisateur
    user = {
        "Age": data["Age"],
        "Gender": data["Gender"],
        "Weight (kg)": data["Weight"],
        "Height (m)": data["Height"],
        "BMI": data["BMI"],
        "Experience_Level": data["Experience_Level"],
        "Session_Duration (hours)": data["Duration"],
        "Workout_Type": data["Workout_Type"]
    }

    df = pd.DataFrame([user])

    # 🔹 One-hot encoding
    df = pd.get_dummies(df)

    # Ajouter colonnes manquantes
    for col in MODEL_COLUMNS:
        if col not in df:
            df[col] = 0

    df = df[MODEL_COLUMNS]

    # 🔹 Prédiction calories
    calories = model.predict(df)[0]

    # 🔹 Choisir programme
    program = choose_program(calories)

    # 🔹 Récupérer exercices
    exercises = get_exercises(program)

    return {
        "calories_estimees": round(calories, 2),
        "programme": program,
        "exercices": exercises
    }