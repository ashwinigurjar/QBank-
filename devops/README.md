# QBank — AI-Native Banking Platform

> A white-label, multi-tenant, AI-native banking software platform — featuring a Customer Portal, Admin/Back-office Portal, Spring Boot 3 API, PostgreSQL 16, Redis, Qdrant vector search, MinIO object storage, and Anthropic Claude AI integration. Fully containerised; one command to run.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Quick Start — Single Command](#2-quick-start--single-command)
3. [Default Credentials](#3-default-credentials)
4. [Port Map](#4-port-map)
5. [Environment Variable Reference](#5-environment-variable-reference)
6. [Architecture Overview](#6-architecture-overview)
7. [Project Structure](#7-project-structure)
8. [Development Guide](#8-development-guide)
9. [Using Real Anthropic AI](#9-using-real-anthropic-ai)
10. [Running Backend Tests](#10-running-backend-tests)
11. [Deployment Guide](#11-deployment-guide)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. Prerequisites

| Tool | Minimum Version | Install |
|---|---|---|
| Docker Desktop (or Docker Engine) | 24.x | [docker.com](https://www.docker.com/get-started) |
| Docker Compose | v2.x (included in Docker Desktop 4.x+) | Bundled |
| Git | 2.x | [git-scm.com](https://git-scm.com) |

> **Windows users:** Docker Desktop with WSL 2 backend is strongly recommended. PowerShell 5.1+ is required for `start.ps1`.

> **Mac users (Apple Silicon):** All images are multi-arch (amd64/arm64). No Rosetta needed.

---

## 2. Quick Start — Single Command

### Step 1 — Clone

```bash
git clone https://github.com/your-org/qbank.git
cd qbank
