# HeartCast: CVD Risk Prediction

A Streamlit web app that predicts the 10-year risk of cardiovascular disease (CVD) using a machine learning model trained on the Framingham Heart Study dataset. It provides a risk estimate, tailored health recommendations, and a downloadable PDF report.

## Features
- Two-column patient input form (Demographics & Lifestyle, Clinical Measurements)
- XGBoost model with standardized inputs
- Risk categorization: Low, Borderline, Intermediate, High
- Specific health recommendations per risk level
- Generate and download a PDF report
- “Test Again” to reset and return to the top page

## Requirements
See `requirements.txt`:
- streamlit
- pandas
- numpy
- scikit-learn
- xgboost
- reportlab

## Setup (Windows)
1. Open a terminal in the project folder.
2. Create and activate a virtual environment (optional):
   ```
   python -m venv .venv
   .\.venv\Scripts\activate
   ```
3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

## Run
Launch the app:
```
streamlit run app.py
```
The app will open at `http://localhost:8501`.

## Usage
1. Read and accept the Terms and Conditions.
2. Fill out patient information in both columns.
3. Click “Predict CVD Risk” to view:
   - Risk level and probability
   - Health recommendations
   - PDF download button
4. Click “Test Again” to reset and return to the start.

## Project Structure
```
HeartCast_G8_BSCS3A/
├─ app.py                # Streamlit app
├─ framingham.csv        # Dataset (not included in repo by default)
├─ requirements.txt      # Dependencies
├─ model.pkl             # Saved model (generated at runtime)
├─ scaler.pkl            # Saved scaler (generated at runtime)
└─ README.md             # Project documentation
```

## Notes
- Ensure `framingham.csv` is present in the project root.
- The app saves `model.pkl` and `scaler.pkl` after training.
- Predictions are for educational purposes only.