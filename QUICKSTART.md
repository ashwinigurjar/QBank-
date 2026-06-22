# QBank — Quick Start Guide

## Prerequisites

- **Docker Desktop** 24.0+ (includes Docker Compose v2)
- **Docker Compose** v2.20+ (bundled with Docker Desktop)
- No local Node.js or Java required — everything runs in containers

Minimum system resources: 8 GB RAM, 20 GB free disk space (Postgres + MinIO + Qdrant + build cache).

---

## Quick Start (Single Command)

```bash
cd devops
docker compose up --build
