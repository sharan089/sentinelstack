import time
import requests
import psutil
import os

API_URL = "http://backend:8000/metrics"
API_KEY = os.getenv("API_KEY")

HEADERS = {
    "X-API-Key": API_KEY
}

def collect_metrics():
    cpu = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory().percent
    return cpu, memory

while True:
    cpu, memory = collect_metrics()

    payload = {
        "cpu_usage": cpu,
        "memory_usage": memory
    }

    try:
        r = requests.post(API_URL, json=payload, headers=HEADERS, timeout=5)
        print("Sent:", payload, "Status:", r.status_code)
    except Exception as e:
        print("Error:", e)

    time.sleep(5)
