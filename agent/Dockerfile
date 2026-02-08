FROM python:3.13-slim

WORKDIR /agent

RUN pip install psutil requests

COPY agent.py .

CMD ["python", "agent.py"]
