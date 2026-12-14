#!/bin/bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TERRAFORM_DIR="$SCRIPT_DIR/terraform"
ANSIBLE_DIR="$SCRIPT_DIR/ansible"
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'
log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

check_prerequisites() {
    log_info "Checking prerequisites..."
    for cmd in terraform ansible-playbook aws docker; do
        if ! command -v $cmd &> /dev/null; then log_error "$cmd not installed"; exit 1; fi
    done
    [[ ! -f ~/.ssh/cascadeguard-key ]] && ssh-keygen -t ed25519 -f ~/.ssh/cascadeguard-key -N ""
    if [[ -z "${AWS_ACCESS_KEY_ID:-}" ]] || [[ -z "${AWS_SECRET_ACCESS_KEY:-}" ]]; then
        [[ -f "$SCRIPT_DIR/.env" ]] && export $(grep -v '^#' "$SCRIPT_DIR/.env" | xargs) || { log_error "AWS creds required"; exit 1; }
    fi
    log_success "Prerequisites OK"
}

update_ansible_inventory() {
    local ip="$1"
    log_info "Updating Ansible inventory: $ip"
    cat > "$ANSIBLE_DIR/hosts" << INV_EOF
[cascadeguard]
cascadeguard-ec2 ansible_host=$ip ansible_user=ubuntu ansible_ssh_private_key_file=~/.ssh/cascadeguard-key
[cascadeguard:vars]
ansible_python_interpreter=/usr/bin/python3
ansible_ssh_common_args='-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null'
INV_EOF
    log_success "Inventory updated with IP: $ip"
}

run_ansible() {
    log_info "Running Ansible..."
    local ip=$(terraform -chdir="$TERRAFORM_DIR" output -raw instance_public_ip 2>/dev/null || terraform -chdir="$TERRAFORM_DIR" output -raw instance_ip 2>/dev/null)
    log_info "Waiting for SSH on $ip..."
    local attempts=0 max=30
    while ! ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 -i ~/.ssh/cascadeguard-key ubuntu@$ip "echo ready" 2>/dev/null; do
        ((attempts++))
        [[ $attempts -ge $max ]] && { log_error "SSH timeout"; exit 1; }
        log_info "Attempt $attempts/$max..."
        sleep 10
    done
    update_ansible_inventory "$ip"
    ansible-playbook -i "$ANSIBLE_DIR/hosts" "$ANSIBLE_DIR/site.yml" -e "github_pat=${GITHUB_PAT:-}" -e "image_tag=${IMAGE_TAG:-latest}"
    log_success "Ansible completed"
}

case "${1:-help}" in
    apply|full) check_prerequisites; run_ansible ;;
    *) echo "Usage: ./deploy.sh [apply|full]"; exit 1 ;;
esac
