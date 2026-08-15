"""
Simulated notification dispatcher.
In production this would integrate with SMS, email, or push notification APIs.
"""
import logging
from datetime import datetime

logger = logging.getLogger("safeguard.notifications")


def _log_notification(channel: str, recipient: str, message: str, severity: str):
    logger.info(
        "[NOTIFICATION] channel=%s recipient=%s severity=%s message=%s",
        channel, recipient, severity, message,
    )


def notify_worker(worker_id: str, message: str, severity: str = "INFO"):
    _log_notification("WEARABLE_BUZZ", f"worker:{worker_id}", message, severity)
    return {"sent": True, "channel": "wearable", "recipient": worker_id, "at": datetime.utcnow().isoformat()}


def notify_supervisor(supervisor_username: str, message: str, severity: str = "WARNING"):
    _log_notification("DASHBOARD_POPUP", f"supervisor:{supervisor_username}", message, severity)
    return {"sent": True, "channel": "dashboard", "recipient": supervisor_username, "at": datetime.utcnow().isoformat()}


def notify_safety_officer(officer_username: str, message: str, severity: str = "HIGH"):
    _log_notification("EMAIL+SMS", f"officer:{officer_username}", message, severity)
    return {"sent": True, "channel": "email+sms", "recipient": officer_username, "at": datetime.utcnow().isoformat()}


def notify_emergency(message: str):
    _log_notification("PA_SYSTEM+SMS_BLAST", "ALL_SAFETY_TEAM", message, "CRITICAL")
    return {"sent": True, "channel": "pa_system+sms_blast", "recipient": "all", "at": datetime.utcnow().isoformat()}


def dispatch(severity: str, worker_id: str = None, message: str = "", extra: dict = None):
    """Route notification to appropriate channel based on severity."""
    results = []
    if severity == "INFO" and worker_id:
        results.append(notify_worker(worker_id, message, severity))
    elif severity == "WARNING":
        if worker_id:
            results.append(notify_worker(worker_id, message, severity))
        results.append(notify_supervisor("supervisor", message, severity))
    elif severity == "HIGH":
        if worker_id:
            results.append(notify_worker(worker_id, message, severity))
        results.append(notify_safety_officer("officer", message, severity))
    elif severity == "CRITICAL":
        results.append(notify_emergency(message))
    return results
