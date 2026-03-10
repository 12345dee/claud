# 🛒 DevOps Store

A React e-commerce app with full DevOps automation — Docker, Jenkins CI/CD, AWS EKS, Prometheus & Grafana.

---

## 📁 Repo Structure

```
devops-store/
├── src/
│   ├── App.jsx              ← React frontend (product listing, cart, search)
│   └── main.jsx             ← Entry point
├── k8s/
│   ├── base/
│   │   ├── namespace.yaml   ← Kubernetes namespace
│   │   ├── configmap.yaml   ← App environment config
│   │   ├── deployment.yaml  ← Deployment + health checks + anti-affinity
│   │   └── service.yaml     ← AWS ALB + HPA (auto-scaling) + PDB
│   └── monitoring/
│       ├── prometheus.yaml  ← Prometheus + 4 alert rules + RBAC
│       └── grafana.yaml     ← Grafana + Prometheus datasource
├── scripts/
│   └── bootstrap.sh         ← One-shot deploy script
├── Dockerfile               ← Multi-stage: Node build → Nginx serve
├── docker-compose.yml       ← Local development
├── nginx.conf               ← SPA routing + gzip + security headers
├── Jenkinsfile              ← 7-stage CI/CD pipeline
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 3 Ways to Run

### Option 1 — Run locally (no Docker)
```bash
npm install
npm run dev
# Open http://localhost:5173
```

### Option 2 — Run with Docker
```bash
docker compose up --build
# Open http://localhost:3000
```

### Option 3 — Deploy to AWS EKS
```bash
# 1. Edit k8s/base/deployment.yaml — replace <YOUR_AWS_ACCOUNT_ID>
# 2. Edit k8s/monitoring/grafana.yaml — change the admin password
# 3. Run:
chmod +x scripts/bootstrap.sh
./scripts/bootstrap.sh devops-store-cluster us-east-1
```

---

## ⚙️ Jenkins CI/CD Setup

### Step 1 — Install plugins
Go to **Manage Jenkins → Plugins** and install:
- Pipeline, Docker Pipeline, Amazon ECR, Kubernetes CLI, Slack Notification

### Step 2 — Add credentials
Go to **Manage Jenkins → Credentials** and add:

| Credential ID     | Type           | What to put               |
|-------------------|----------------|---------------------------|
| `aws-credentials` | AWS credentials | IAM Access Key + Secret   |
| `aws-account-id`  | Secret text     | Your 12-digit account ID  |
| `eks-kubeconfig`  | Secret file     | Your EKS kubeconfig file  |

### Step 3 — Create pipeline
1. New Item → Pipeline
2. Pipeline script from SCM → Git → your repo URL
3. Script Path: `Jenkinsfile`
4. Save → Build Now

### Pipeline stages
```
Checkout → Install & Lint → Build App → Build & Push to ECR
        → Security Scan → Deploy to EKS → Smoke Test
```
On failure: **auto-rollback** triggers automatically.

---

## 📊 Monitoring

| Service    | How to access                                              |
|------------|------------------------------------------------------------|
| Grafana    | `kubectl get svc grafana -n devops-store` → LoadBalancer URL |
| Prometheus | `kubectl port-forward svc/prometheus 9090:9090 -n devops-store` |

**Alert rules included:** App down, High CPU (>80%), High Memory (>85%), Pod crash-looping.

---

## 🔧 Useful Commands

```bash
# Watch pods
kubectl get pods -n devops-store -w

# View logs
kubectl logs -l app=devops-store -n devops-store -f

# Manual rollback
kubectl rollout undo deployment/devops-store -n devops-store

# Check autoscaler
kubectl get hpa -n devops-store
```

---

## ⚠️ Before deploying to AWS — update these 2 files

1. **`k8s/base/deployment.yaml` line 20** — replace `<YOUR_AWS_ACCOUNT_ID>`
2. **`k8s/monitoring/grafana.yaml`** — change `Ch@ngeMe123!` to a real password
