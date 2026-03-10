#!/usr/bin/env bash
# Usage: ./scripts/bootstrap.sh <cluster-name> <aws-region>
set -euo pipefail

CLUSTER_NAME="${1:-devops-store-cluster}"
AWS_REGION="${2:-us-east-1}"
NAMESPACE="devops-store"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

info "Checking required tools..."
for tool in aws kubectl docker; do
  command -v "$tool" &>/dev/null || error "$tool is not installed."
  info "  ✓ $tool"
done

info "Connecting to EKS: $CLUSTER_NAME in $AWS_REGION"
aws eks update-kubeconfig --region "$AWS_REGION" --name "$CLUSTER_NAME"

info "Applying base manifests..."
kubectl apply -f k8s/base/namespace.yaml
kubectl apply -f k8s/base/configmap.yaml
kubectl apply -f k8s/base/deployment.yaml
kubectl apply -f k8s/base/service.yaml

info "Deploying monitoring stack..."
kubectl apply -f k8s/monitoring/prometheus.yaml
kubectl apply -f k8s/monitoring/grafana.yaml

info "Waiting for rollouts..."
kubectl rollout status deployment/devops-store -n "$NAMESPACE" --timeout=120s
kubectl rollout status deployment/prometheus   -n "$NAMESPACE" --timeout=120s
kubectl rollout status deployment/grafana      -n "$NAMESPACE" --timeout=120s

APP_LB=$(kubectl get svc devops-store-service -n "$NAMESPACE" \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null || echo "pending...")
GRAFANA_LB=$(kubectl get svc grafana -n "$NAMESPACE" \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null || echo "pending...")

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║        ✅ Deployment Complete!           ║${NC}"
echo -e "${GREEN}╠══════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║${NC}  App:       http://$APP_LB"
echo -e "${GREEN}║${NC}  Grafana:   http://$GRAFANA_LB"
echo -e "${GREEN}║${NC}  Prometheus: kubectl port-forward svc/prometheus 9090:9090 -n $NAMESPACE"
echo -e "${GREEN}╚══════════════════════════════════════════╝${NC}"
warn "If URLs show 'pending', run: kubectl get svc -n $NAMESPACE -w"
