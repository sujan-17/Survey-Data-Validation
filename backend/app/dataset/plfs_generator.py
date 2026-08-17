import random
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import os

STATES_DISTRICTS = {
    "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik"],
    "Uttar Pradesh": ["Lucknow", "Kanpur", "Varanasi", "Agra"],
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem"],
    "Karnataka": ["Bengaluru", "Mysuru", "Hubballi", "Mangaluru"],
    "Delhi": ["Central Delhi", "South Delhi", "North Delhi", "East Delhi"]
}

EDUCATION_LEVELS = [
    "Illiterate", "Below Primary", "Primary", "Middle", "Secondary",
    "Higher Secondary", "Diploma/Certificate", "Graduate", "Post Graduate & Above"
]

MARITAL_STATUSES = ["Never Married", "Currently Married", "Widowed", "Divorced/Separated"]

# PLFS Standard Activity Statuses (Principal Activity)
ACTIVITY_STATUSES = {
    11: "Self-Employed (Own Account Worker)",
    12: "Employer",
    21: "Unpaid Family Helper",
    31: "Regular Salaried/Wage Employee",
    41: "Casual Labour in Public Works",
    51: "Casual Labour in Other Works",
    81: "Unemployed (Seeking/Available for Work)",
    91: "Attending Educational Institution",
    92: "Attending Domestic Duties",
    93: "Attending Domestic Duties & Free Collection",
    97: "Others (Disabled, Elderly, etc.)"
}

ENUMERATORS = [f"ENUM-{i:03d}" for i in range(101, 125)]
FRAUDULENT_ENUMERATORS = ["ENUM-901", "ENUM-902"] # Synthetic bad actors

def generate_plfs_dataset(num_records=1000, survey_year=2024, inject_anomalies=True, seed=42):
    random.seed(seed)
    np.random.seed(seed)
    
    records = []
    start_date = datetime(survey_year, 1, 1)
    
    for i in range(1, num_records + 1):
        record_id = f"PLFS-{survey_year}-{i:05d}"
        hh_num = (i // 4) + 1000
        household_id = f"HH-{survey_year}-{hh_num:05d}"
        person_id = (i % 4) + 1
        
        state = random.choice(list(STATES_DISTRICTS.keys()))
        district = random.choice(STATES_DISTRICTS[state])
        sector = random.choice(["Rural", "Urban"])
        
        # Demographics
        age = int(np.clip(np.random.normal(35, 18), 2, 85))
        gender = random.choices(["Male", "Female", "Transgender"], weights=[0.50, 0.49, 0.01])[0]
        
        # Marital Status based on age
        if age < 18:
            marital_status = "Never Married"
        else:
            marital_status = random.choices(MARITAL_STATUSES, weights=[0.25, 0.65, 0.07, 0.03])[0]
            
        # Education level based on age
        if age < 6:
            education = "Illiterate"
        elif age < 14:
            education = random.choice(["Illiterate", "Below Primary", "Primary", "Middle"])
        elif age < 18:
            education = random.choice(["Middle", "Secondary", "Higher Secondary"])
        else:
            education = random.choices(EDUCATION_LEVELS, weights=[0.20, 0.10, 0.15, 0.15, 0.15, 0.12, 0.03, 0.07, 0.03])[0]
            
        # Activity Status & Labor Metrics
        if age < 14:
            activity_code = 91 # Student
            hours_worked = 0
            monthly_earnings = 0
        elif age >= 65:
            activity_code = random.choices([97, 11, 92], weights=[0.70, 0.15, 0.15])[0]
            hours_worked = random.randint(0, 20) if activity_code == 11 else 0
            monthly_earnings = random.randint(2000, 15000) if activity_code == 11 else 0
        else:
            # Working age (14-64)
            activity_code = random.choices(
                [11, 12, 21, 31, 41, 51, 81, 91, 92, 97],
                weights=[0.25, 0.03, 0.07, 0.28, 0.05, 0.10, 0.06, 0.08, 0.07, 0.01]
            )[0]
            
            if activity_code in [11, 12, 31, 41, 51]: # Employed
                hours_worked = int(np.clip(np.random.normal(42, 10), 10, 70))
                if activity_code == 31: # Regular salaried
                    monthly_earnings = int(np.clip(np.random.lognormal(9.8, 0.6), 5000, 150000))
                elif activity_code in [11, 12]:
                    monthly_earnings = int(np.clip(np.random.lognormal(9.5, 0.8), 3000, 200000))
                else: # Casual labour
                    monthly_earnings = int(np.clip(np.random.normal(7500, 2000), 2000, 18000))
            else:
                hours_worked = 0
                monthly_earnings = 0
                
        # Enumerator & Date
        enumerator = random.choice(ENUMERATORS)
        survey_date = (start_date + timedelta(days=random.randint(0, 300))).strftime("%Y-%m-%d")
        
        # Telework status (for schemas 2025/2026)
        telework = "No"
        if survey_year >= 2025 and activity_code == 31:
            telework = random.choices(["No", "Hybrid Remote", "Full Remote"], weights=[0.70, 0.20, 0.10])[0]
            
        record = {
            "record_id": record_id,
            "household_id": household_id,
            "person_id": person_id,
            "survey_year": survey_year,
            "state": state,
            "district": district,
            "sector": sector,
            "gender": gender,
            "age": age,
            "marital_status": marital_status,
            "education_level": education,
            "activity_code": activity_code,
            "activity_description": ACTIVITY_STATUSES.get(activity_code, "Unknown"),
            "weekly_hours_worked": hours_worked,
            "monthly_earnings": monthly_earnings,
            "telework_status": telework,
            "enumerator_id": enumerator,
            "survey_date": survey_date,
            "is_anomaly": False,
            "anomaly_type": "Normal"
        }
        records.append(record)
        
    df = pd.DataFrame(records)
    
    if inject_anomalies:
        # Inject ~5-8% controlled synthetic anomalies to test model accuracy
        anomaly_count = int(num_records * 0.07)
        indices_to_corrupt = random.sample(range(len(df)), anomaly_count)
        
        for idx in indices_to_corrupt:
            anomaly_kind = random.choice([
                "referential_age_child_earner",
                "referential_age_postgrad",
                "statistical_impossible_hours",
                "statistical_casual_income_outlier",
                "enumerator_digit_preference",
                "existential_missing_activity"
            ])
            
            df.at[idx, "is_anomaly"] = True
            df.at[idx, "anomaly_type"] = anomaly_kind
            
            if anomaly_kind == "referential_age_child_earner":
                df.at[idx, "age"] = random.randint(6, 10)
                df.at[idx, "activity_code"] = 31 # Regular salaried
                df.at[idx, "activity_description"] = ACTIVITY_STATUSES[31]
                df.at[idx, "weekly_hours_worked"] = 55
                df.at[idx, "monthly_earnings"] = 65000
            elif anomaly_kind == "referential_age_postgrad":
                df.at[idx, "age"] = 11
                df.at[idx, "education_level"] = "Post Graduate & Above"
            elif anomaly_kind == "statistical_impossible_hours":
                df.at[idx, "weekly_hours_worked"] = random.randint(140, 180) # > 168 max hours in a week
            elif anomaly_kind == "statistical_casual_income_outlier":
                df.at[idx, "activity_code"] = 51 # Casual labour
                df.at[idx, "activity_description"] = ACTIVITY_STATUSES[51]
                df.at[idx, "monthly_earnings"] = random.randint(450000, 900000) # Extreme outlier for casual labor
            elif anomaly_kind == "enumerator_digit_preference":
                df.at[idx, "enumerator_id"] = "ENUM-901" # Flagged bad actor
                df.at[idx, "monthly_earnings"] = 25000 # Exact repeated constant number
                df.at[idx, "weekly_hours_worked"] = 40
            elif anomaly_kind == "existential_missing_activity":
                df.at[idx, "activity_code"] = None
                df.at[idx, "activity_description"] = "MISSING"

        # Inject Enumerator ENUM-901 / ENUM-902 batch fraud records (Cluster Anomaly)
        fraud_records_count = int(num_records * 0.03)
        for j in range(fraud_records_count):
            f_idx = random.randint(0, len(df)-1)
            df.at[f_idx, "enumerator_id"] = "ENUM-901"
            df.at[f_idx, "monthly_earnings"] = 20000 # Zero variance digit preference
            df.at[f_idx, "weekly_hours_worked"] = 40
            df.at[f_idx, "is_anomaly"] = True
            df.at[f_idx, "anomaly_type"] = "enumerator_digit_preference"

    return df

def save_default_datasets(data_dir="data"):
    os.makedirs(data_dir, exist_ok=True)
    
    # 2024 Baseline (Historical dataset for training)
    df_2024 = generate_plfs_dataset(num_records=1500, survey_year=2024, inject_anomalies=True, seed=101)
    df_2024.to_csv(os.path.join(data_dir, "plfs_2024_historical_baseline.csv"), index=False)
    
    # 2025 Ongoing Survey Round (Validation target batch)
    df_2025 = generate_plfs_dataset(num_records=1200, survey_year=2025, inject_anomalies=True, seed=202)
    df_2025.to_csv(os.path.join(data_dir, "plfs_2025_validation_batch.csv"), index=False)
    
    # 2026 Next Survey Round (With new schema fields)
    df_2026 = generate_plfs_dataset(num_records=1000, survey_year=2026, inject_anomalies=True, seed=303)
    df_2026.to_csv(os.path.join(data_dir, "plfs_2026_future_batch.csv"), index=False)
    
    print(f"Default PLFS datasets generated successfully in {data_dir}/")
    return df_2024, df_2025, df_2026

if __name__ == "__main__":
    save_default_datasets()
