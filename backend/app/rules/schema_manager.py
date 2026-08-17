import json
import os

DEFAULT_SCHEMAS = {
    "plfs_2024": {
        "survey_name": "Periodic Labour Force Survey (PLFS) 2024",
        "survey_year": 2024,
        "version": "1.0",
        "fields": {
            "record_id": {"type": "string", "required": True, "label": "Record ID"},
            "household_id": {"type": "string", "required": True, "label": "Household ID"},
            "person_id": {"type": "integer", "required": True, "label": "Person ID"},
            "state": {"type": "string", "required": True, "label": "State"},
            "district": {"type": "string", "required": True, "label": "District"},
            "sector": {"type": "categorical", "allowed_values": ["Rural", "Urban"], "required": True, "label": "Sector"},
            "gender": {"type": "categorical", "allowed_values": ["Male", "Female", "Transgender"], "required": True, "label": "Gender"},
            "age": {"type": "integer", "min": 0, "max": 120, "required": True, "label": "Age"},
            "marital_status": {"type": "categorical", "allowed_values": ["Never Married", "Currently Married", "Widowed", "Divorced/Separated"], "required": True, "label": "Marital Status"},
            "education_level": {"type": "categorical", "allowed_values": [
                "Illiterate", "Below Primary", "Primary", "Middle", "Secondary",
                "Higher Secondary", "Diploma/Certificate", "Graduate", "Post Graduate & Above"
            ], "required": True, "label": "Education Level"},
            "activity_code": {"type": "integer", "allowed_values": [11, 12, 21, 31, 41, 51, 81, 91, 92, 93, 97], "required": True, "label": "Activity Status Code"},
            "weekly_hours_worked": {"type": "float", "min": 0, "max": 168, "required": True, "label": "Weekly Hours Worked"},
            "monthly_earnings": {"type": "float", "min": 0, "max": 1000000, "required": True, "label": "Monthly Earnings (INR)"},
            "enumerator_id": {"type": "string", "required": True, "label": "Enumerator ID"},
            "survey_date": {"type": "date", "required": True, "label": "Survey Date"}
        },
        "field_aliases": {
            "hh_id": "household_id",
            "p_id": "person_id",
            "status_code": "activity_code",
            "hours": "weekly_hours_worked",
            "earnings": "monthly_earnings",
            "income": "monthly_earnings",
            "enum_id": "enumerator_id"
        }
    },
    "plfs_2025": {
        "survey_name": "Periodic Labour Force Survey (PLFS) 2025 (Updated Questionnaire)",
        "survey_year": 2025,
        "version": "2.0",
        "fields": {
            "record_id": {"type": "string", "required": True, "label": "Record ID"},
            "household_id": {"type": "string", "required": True, "label": "Household ID"},
            "person_id": {"type": "integer", "required": True, "label": "Person ID"},
            "state": {"type": "string", "required": True, "label": "State"},
            "district": {"type": "string", "required": True, "label": "District"},
            "sector": {"type": "categorical", "allowed_values": ["Rural", "Urban"], "required": True, "label": "Sector"},
            "gender": {"type": "categorical", "allowed_values": ["Male", "Female", "Transgender"], "required": True, "label": "Gender"},
            "age": {"type": "integer", "min": 0, "max": 120, "required": True, "label": "Age"},
            "marital_status": {"type": "categorical", "allowed_values": ["Never Married", "Currently Married", "Widowed", "Divorced/Separated"], "required": True, "label": "Marital Status"},
            "education_level": {"type": "categorical", "allowed_values": [
                "Illiterate", "Below Primary", "Primary", "Middle", "Secondary",
                "Higher Secondary", "Diploma/Certificate", "Graduate", "Post Graduate & Above"
            ], "required": True, "label": "Education Level"},
            "activity_code": {"type": "integer", "allowed_values": [11, 12, 21, 31, 41, 51, 81, 91, 92, 93, 97], "required": True, "label": "Activity Status Code"},
            "weekly_hours_worked": {"type": "float", "min": 0, "max": 168, "required": True, "label": "Weekly Hours Worked"},
            "monthly_earnings": {"type": "float", "min": 0, "max": 1000000, "required": True, "label": "Monthly Earnings (INR)"},
            "telework_status": {"type": "categorical", "allowed_values": ["No", "Hybrid Remote", "Full Remote"], "required": False, "default": "No", "label": "Telework / Remote Status"},
            "enumerator_id": {"type": "string", "required": True, "label": "Enumerator ID"},
            "survey_date": {"type": "date", "required": True, "label": "Survey Date"}
        },
        "field_aliases": {
            "hh_id": "household_id",
            "p_id": "person_id",
            "status_code": "activity_code",
            "hours": "weekly_hours_worked",
            "earnings": "monthly_earnings",
            "remote_work": "telework_status",
            "enum_id": "enumerator_id"
        }
    }
}

class SchemaManager:
    def __init__(self, storage_dir="backend/schemas"):
        self.storage_dir = storage_dir
        os.makedirs(self.storage_dir, exist_ok=True)
        self.schemas = {}
        self._load_or_create_defaults()

    def _load_or_create_defaults(self):
        for schema_id, schema_data in DEFAULT_SCHEMAS.items():
            file_path = os.path.join(self.storage_dir, f"{schema_id}.json")
            if not os.path.exists(file_path):
                with open(file_path, "w", encoding="utf-8") as f:
                    json.dump(schema_data, f, indent=2)
            
            # Load from file
            with open(file_path, "r", encoding="utf-8") as f:
                self.schemas[schema_id] = json.load(f)

    def get_schema(self, schema_id="plfs_2024"):
        return self.schemas.get(schema_id, self.schemas.get("plfs_2024"))

    def list_schemas(self):
        return [
            {
                "schema_id": s_id,
                "survey_name": data.get("survey_name"),
                "survey_year": data.get("survey_year"),
                "version": data.get("version"),
                "field_count": len(data.get("fields", {}))
            }
            for s_id, data in self.schemas.items()
        ]

    def save_custom_schema(self, schema_id, schema_data):
        file_path = os.path.join(self.storage_dir, f"{schema_id}.json")
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(schema_data, f, indent=2)
        self.schemas[schema_id] = schema_data
        return True

    def normalize_record(self, record_dict, schema_id="plfs_2024"):
        """
        Harmonizes incoming data dictionary against target schema specification.
        Handles alias resolution, type coercion, missing default values.
        """
        schema = self.get_schema(schema_id)
        aliases = schema.get("field_aliases", {})
        fields_spec = schema.get("fields", {})
        
        normalized = {}
        
        # 1. Alias mapping
        for raw_k, val in record_dict.items():
            canonical_k = aliases.get(raw_k.lower(), raw_k)
            normalized[canonical_k] = val
            
        # 2. Field coercion and default filling
        for field_name, spec in fields_spec.items():
            if field_name not in normalized or normalized[field_name] is None or normalized[field_name] == "":
                if "default" in spec:
                    normalized[field_name] = spec["default"]
                else:
                    normalized[field_name] = None
            else:
                # Basic Coercion
                f_type = spec.get("type")
                val = normalized[field_name]
                try:
                    if f_type == "integer" and val is not None:
                        normalized[field_name] = int(float(val))
                    elif f_type == "float" and val is not None:
                        normalized[field_name] = float(val)
                    elif f_type == "string" and val is not None:
                        normalized[field_name] = str(val).strip()
                except Exception:
                    pass
                    
        return normalized

# Global instance
schema_manager = SchemaManager()
