from flask import Flask, request, render_template
import pandas as pd
import pickle
import os
from sklearn.ensemble import RandomForestClassifier

from sklearn.model_selection import train_test_split

app = Flask(__name__)

# Define model filename
MODEL_FILENAME = 'crop_model.pkl'

# Load and preprocess the dataset
df = pd.read_csv(r'merged_crop_data_final.csv')
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
y = df['Crop']

# Train and save model if not already saved
if not os.path.exists(MODEL_FILENAME):
    model = DecisionTreeClassifier(max_depth=5, random_state=42)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model.fit(X_train, y_train)
    with open(MODEL_FILENAME, 'wb') as file:
        pickle.dump(model, file)

# Load model (once, not in every request)
with open(MODEL_FILENAME, 'rb') as file:
    loaded_model = pickle.load(file)

# Routes
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict')
def predict():
    return render_template('predict.html')

@app.route('/profile')
def profile():
    return render_template('profile.html')

@app.route('/contact')
def contact():
    return render_template('contact.html')

@app.route('/result')
def result():
    return render_template('result.html')

@app.route('/register')
def register():
    return render_template('register.html')

@app.route('/weather')
def weather():
    return render_template('weather.html')

@app.route('/workflow')
def workflow():
    return render_template('workflow.html')

@app.route('/features')
def features():
    return render_template('features.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route("/predict_result", methods=["POST"])
def predict_result():
    try:
        # Get input values
        nitrogen = float(request.form['nitrogen'])
        phosphorus = float(request.form['phosphorus'])
        potassium = float(request.form['potassium'])
        temperature = float(request.form['temperature'])
        humidity = float(request.form['humidity'])
        soil_ph = float(request.form['ph'])
        rainfall = float(request.form['rainfall'])

        input_data = [[nitrogen, phosphorus, potassium, temperature, humidity, soil_ph, rainfall]]

        # Predict probabilities
        probabilities = loaded_model.predict_proba(input_data)[0]
        classes = loaded_model.classes_

        crop_prob_pairs = sorted(zip(classes, probabilities), key=lambda x: x[1], reverse=True)
        top_crops = crop_prob_pairs[:2]

        recommendations = []
        for crop_name, prob in top_crops:
            crop_data = df[df['Crop'] == crop_name]
            crop_yield = round(crop_data['Yield'].mean(), 2) if 'Yield' in crop_data.columns else "N/A"
            recommendations.append({
                "name": crop_name,
                "probability": round(prob * 100, 2),
                "yield": crop_yield
            })

        return render_template("result.html",
                               recommendations=recommendations,
                               nitrogen=nitrogen,
                               phosphorus=phosphorus,
                               potassium=potassium,
                               temperature=temperature,
                               humidity=humidity,
                               ph=soil_ph,
                               rainfall=rainfall)
    except Exception as e:
        return f"Error in prediction: {str(e)}"

if __name__ == "__main__":
    app.run(debug=True)
