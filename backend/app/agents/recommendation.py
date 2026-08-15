"""Agent 9 — RecommendationAgent: generates bilingual safety recommendations."""
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.recommendation import Recommendation

# ---------------------------------------------------------------------------
# Template library (EN + GU)
# ---------------------------------------------------------------------------

_TEMPLATES = {
    "PPE": {
        "LOW": {
            "en": "Ensure all PPE items are worn before entering the work zone. Conduct a quick PPE checklist.",
            "gu": "કાર્ય ઝોનમાં પ્રવેશ કરતા પહેલા તમામ PPE પહેરો. ઝડપી PPE ચેકલિસ્ટ કરો.",
            "priority": "MEDIUM",
        },
        "MEDIUM": {
            "en": "Multiple PPE violations detected. Conduct immediate PPE training and enforce compliance checks.",
            "gu": "અનેક PPE ઉલ્લંઘન શોધાયા. તાત્કાલિક PPE તાલીમ કરો અને અનુપાલન ચકાસો.",
            "priority": "HIGH",
        },
        "HIGH": {
            "en": "Critical PPE non-compliance. Stop work order until full PPE compliance is confirmed by supervisor.",
            "gu": "ગંભીર PPE ઉલ્લંઘન. સુપરવાઇઝર PPE અનુપાલન ચકાસે ત્યાં સુધી કામ બંધ.",
            "priority": "CRITICAL",
        },
    },
    "FATIGUE": {
        "LOW": {
            "en": "Schedule a 10–15 minute break within the next hour to prevent fatigue buildup.",
            "gu": "થાક ઘટાડવા આગામી કલાકમાં 10-15 મિનિટનો વિરામ આપો.",
            "priority": "LOW",
        },
        "MEDIUM": {
            "en": "Worker shows elevated fatigue. Assign a 30-minute mandatory rest break. Reduce heavy physical tasks.",
            "gu": "કર્મચારીમાં ઊંચો થાક. 30 મિનિટ ફરજિયાત આરામ. ભારે કામ ઓછું કરો.",
            "priority": "MEDIUM",
        },
        "HIGH": {
            "en": "High fatigue risk. Remove worker from safety-critical tasks immediately. Supervisor must intervene.",
            "gu": "ઊંચો થાક જોખમ. કર્મચારીને સલામતી-ક્રિટિકલ કામથી તાત્કાલિક હટાવો.",
            "priority": "HIGH",
        },
        "CRITICAL": {
            "en": "Critical fatigue. Worker must be relieved from duty. Medical assessment recommended.",
            "gu": "ગંભીર થાક. કર્મચારીને ફરજમાંથી મુક્ત કરો. તબીબી મૂલ્યાંકન સૂચવ્યું.",
            "priority": "CRITICAL",
        },
    },
    "BEHAVIOR": {
        "LOW": {
            "en": "Remind worker of safety protocols and zone regulations through toolbox talk.",
            "gu": "ટૂલબૉક્સ ટૉક દ્વારા કર્મચારીને સલામતી નિયમોની યાદ અપાવો.",
            "priority": "LOW",
        },
        "MEDIUM": {
            "en": "Issue a formal safety warning. Schedule behavior-based safety (BBS) session within 24 hours.",
            "gu": "ઔપચારિક સલામતી ચેતવણી આપો. 24 કલાકમાં BBS સત્ર ગોઠવો.",
            "priority": "MEDIUM",
        },
        "HIGH": {
            "en": "Repeated unsafe behavior detected. Suspend worker from hazardous tasks. Mandatory retraining required.",
            "gu": "વારંવાર અસુરક્ષિત વ્યવહાર. ખતરનાક કામ પર સ્થગિત. ફરજિયાત પુનઃ-તાલીમ.",
            "priority": "HIGH",
        },
    },
    "ENVIRONMENTAL": {
        "LOW": {
            "en": "Monitor environmental conditions closely. Ensure sensors are calibrated.",
            "gu": "પર્યાવરણ સ્થિતિ નજીકથી નિરીક્ષण કરો. સેન્સર કેલિબ્રેટ સુનિશ્ચિત કરો.",
            "priority": "LOW",
        },
        "MEDIUM": {
            "en": "Elevated environmental risk. Increase ventilation, check gas detectors, and brief workers.",
            "gu": "ઊંચું પર્યાવરણ જોખમ. વેન્ટિલેશન વધારો, ગેસ ડિટેક્ટર ચકાસો.",
            "priority": "MEDIUM",
        },
        "HIGH": {
            "en": "High environmental hazard. Evacuate non-essential personnel. Activate emergency protocols.",
            "gu": "ઊંચો પર્યાવરણ ભય. બિન-આવશ્યક કર્મચારીઓ ખાલી કરો. ઈમરજન્સી પ્રોટોકોલ સક્રિય.",
            "priority": "HIGH",
        },
        "CRITICAL": {
            "en": "CRITICAL environmental hazard. Full zone evacuation required. Contact emergency services.",
            "gu": "ગંભીર પર્યાવરણ ભય. સંપૂર્ણ ઝોન ખાલી. ઈમરજન્સી સેવા સંપર્ક કરો.",
            "priority": "CRITICAL",
        },
    },
}


class RecommendationAgent:

    def generate_recommendation(
        self,
        db: Session,
        risk_factors: list,
        worker_id: int = None,
        incident_id: int = None,
    ) -> list:
        """
        risk_factors: list of dicts {"type": "PPE|FATIGUE|BEHAVIOR|ENVIRONMENTAL", "level": "LOW|MEDIUM|HIGH|CRITICAL"}
        Returns list of Recommendation ORM objects.
        """
        recommendations = []
        for factor in risk_factors:
            risk_type = factor.get("type", "PPE")
            level = factor.get("level", "MEDIUM")
            template = _TEMPLATES.get(risk_type, {}).get(level)
            if not template:
                # fallback to highest available severity
                available = _TEMPLATES.get(risk_type, {})
                template = available.get("HIGH") or available.get("MEDIUM") or list(available.values())[0] if available else None

            if template:
                rec = Recommendation(
                    worker_id=worker_id,
                    incident_id=incident_id,
                    timestamp=datetime.utcnow(),
                    risk_type=risk_type,
                    recommendation_en=template["en"],
                    recommendation_gu=template["gu"],
                    priority=template["priority"],
                    is_acted_upon=False,
                )
                db.add(rec)
                recommendations.append(rec)

        if recommendations:
            db.commit()
            for r in recommendations:
                db.refresh(r)

        return recommendations

    def get_worker_recommendations(
        self, db: Session, worker_id: int, unacted_only: bool = True
    ) -> list:
        query = db.query(Recommendation).filter(Recommendation.worker_id == worker_id)
        if unacted_only:
            query = query.filter(Recommendation.is_acted_upon == False)  # noqa: E712
        return query.order_by(Recommendation.timestamp.desc()).limit(10).all()
