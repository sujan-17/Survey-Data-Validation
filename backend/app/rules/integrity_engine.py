# Integrity Check Engine for Official Surveys (PLFS & General Surveys)

class IntegrityEngine:
    def __init__(self, schema_manager=None):
        self.schema_manager = schema_manager

    def evaluate_record(self, record, schema_id="plfs_2024"):
        """
        Evaluates a single survey record against existential, referential, and relational logical integrity rules.
        Returns a list of detected integrity rule violations.
        """
        violations = []
        
        # Helper getters with fallback
        age = record.get("age")
        gender = record.get("gender")
        education = record.get("education_level")
        marital = record.get("marital_status")
        activity_code = record.get("activity_code")
        hours = record.get("weekly_hours_worked")
        earnings = record.get("monthly_earnings")
        
        # 1. EXISTENTIAL INTEGRITY CHECKS
        mandatory_fields = ["age", "gender", "sector", "education_level", "enumerator_id", "survey_date"]
        for f in mandatory_fields:
            if record.get(f) is None or str(record.get(f)).strip() == "":
                violations.append({
                    "check_category": "Existential Integrity",
                    "rule_id": f"EX_NULL_{f.upper()}",
                    "severity": "HIGH",
                    "field": f,
                    "description": f"Mandatory field '{f}' is missing or null."
                })

        if activity_code is None or str(activity_code).strip() == "" or str(activity_code) == "None":
            violations.append({
                "check_category": "Existential Integrity",
                "rule_id": "EX_NULL_ACTIVITY_CODE",
                "severity": "HIGH",
                "field": "activity_code",
                "description": "Activity status code is missing."
            })
            
        # 2. REFERENTIAL & RELATIONAL LOGIC CHECKS
        
        # Rule A: Child Labor / Minors in Salaried or Employer Employment
        if age is not None and age < 14 and activity_code in [11, 12, 31, 41, 51]:
            violations.append({
                "check_category": "Referential Integrity",
                "rule_id": "REF_CHILD_EMPLOYMENT",
                "severity": "CRITICAL",
                "field": "age",
                "description": f"Respondent aged {age} is recorded under employed activity code ({activity_code}). Minimum legal work age threshold violated."
            })

        # Rule B: Impossible Education vs. Age
        if age is not None:
            if age < 10 and education in ["Secondary", "Higher Secondary", "Diploma/Certificate", "Graduate", "Post Graduate & Above"]:
                violations.append({
                    "check_category": "Referential Integrity",
                    "rule_id": "REF_AGE_EDUCATION_INCOMPATIBLE",
                    "severity": "HIGH",
                    "field": "education_level",
                    "description": f"Respondent aged {age} cannot hold education status '{education}'."
                })
            elif age < 18 and education in ["Graduate", "Post Graduate & Above"]:
                violations.append({
                    "check_category": "Referential Integrity",
                    "rule_id": "REF_AGE_HIGHER_ED_INCOMPATIBLE",
                    "severity": "HIGH",
                    "field": "education_level",
                    "description": f"Respondent aged {age} cannot hold higher degree '{education}'."
                })

        # Rule C: Marital Status vs. Age
        if age is not None and age < 15 and marital in ["Currently Married", "Widowed", "Divorced/Separated"]:
            violations.append({
                "check_category": "Referential Integrity",
                "rule_id": "REF_MINOR_MARITAL_STATUS",
                "severity": "HIGH",
                "field": "marital_status",
                "description": f"Respondent aged {age} reported marital status '{marital}' below minimum age threshold."
            })

        # Rule D: Inactive / Unemployed Activity reporting Hours or Earnings
        if activity_code in [81, 91, 92, 93, 97]: # Non-working / Student / Domestic
            if hours is not None and hours > 0:
                violations.append({
                    "check_category": "Relational Logic",
                    "rule_id": "LOGIC_INACTIVE_REPORTING_HOURS",
                    "severity": "MEDIUM",
                    "field": "weekly_hours_worked",
                    "description": f"Respondent with non-working activity code ({activity_code}) reported {hours} weekly work hours."
                })
            if earnings is not None and earnings > 0:
                violations.append({
                    "check_category": "Relational Logic",
                    "rule_id": "LOGIC_INACTIVE_REPORTING_EARNINGS",
                    "severity": "HIGH",
                    "field": "monthly_earnings",
                    "description": f"Respondent with non-working activity code ({activity_code}) reported monthly earnings of INR {earnings}."
                })

        # Rule E: Employed Activity reporting Zero Hours or Impossible Hours
        if activity_code in [11, 12, 31, 41, 51]:
            if hours is not None and hours > 168:
                violations.append({
                    "check_category": "Range Bound",
                    "rule_id": "RANGE_IMPOSSIBLE_WEEKLY_HOURS",
                    "severity": "CRITICAL",
                    "field": "weekly_hours_worked",
                    "description": f"Weekly hours worked ({hours}) exceeds maximum hours in a week (168)."
                })
            elif hours is not None and hours == 0 and (earnings is not None and earnings > 0):
                violations.append({
                    "check_category": "Relational Logic",
                    "rule_id": "LOGIC_ZERO_HOURS_WITH_EARNINGS",
                    "severity": "MEDIUM",
                    "field": "weekly_hours_worked",
                    "description": f"Employed respondent reported 0 weekly hours but has earnings of INR {earnings}."
                })

        return violations

    def evaluate_dataset(self, df, schema_id="plfs_2024"):
        """
        Bulk evaluate DataFrame records. Returns list of record-level violation results.
        """
        results = []
        for idx, row in df.iterrows():
            record_dict = row.to_dict()
            violations = self.evaluate_record(record_dict, schema_id=schema_id)
            if violations:
                results.append({
                    "record_id": record_dict.get("record_id", f"REC-{idx}"),
                    "household_id": record_dict.get("household_id"),
                    "enumerator_id": record_dict.get("enumerator_id"),
                    "district": record_dict.get("district"),
                    "violation_count": len(violations),
                    "violations": violations,
                    "max_severity": max([v["severity"] for v in violations], key=lambda s: {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1}.get(s, 0))
                })
        return results

# Global Instance
integrity_engine = IntegrityEngine()
