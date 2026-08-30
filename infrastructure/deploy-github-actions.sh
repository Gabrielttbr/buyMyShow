#!/usr/bin/env bash
set -euo pipefail

# Deploy the GitHub Actions OIDC provider and production deploy role.
#
# Usage:
#   ./infrastructure/deploy-github-actions.sh
#   AWS_REGION=us-east-1 ./infrastructure/deploy-github-actions.sh prod
#
# After this stack exists, set these GitHub environment variables on `production`:
#   AWS_ROLE_ARN  = output GitHubActionsRoleArn
#   AWS_REGION    = region of the buymyshow-prod application stack

ENVIRONMENT_NAME="${1:-prod}"
case "$ENVIRONMENT_NAME" in
  dev|staging|prod) ;;
  *)
    echo "Environment must be one of: dev, staging, prod" >&2
    exit 1
    ;;
esac

AWS_REGION="${AWS_REGION:-${AWS_DEFAULT_REGION:-}}"
if [[ -z "$AWS_REGION" ]]; then
  AWS_REGION="$(aws configure get region || true)"
fi
if [[ -z "$AWS_REGION" ]]; then
  echo "Set AWS_REGION (for example: export AWS_REGION=us-east-1)" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_FILE="${SCRIPT_DIR}/05-github-actions.yml"
STACK_NAME="buymyshow-github-actions"
GITHUB_ORG="${GITHUB_ORG:-Gabrielttbr}"
GITHUB_REPOSITORY="${GITHUB_REPOSITORY:-buyMyShow}"

echo "Deploying stack ${STACK_NAME} in ${AWS_REGION}"
aws cloudformation deploy \
  --template-file "$TEMPLATE_FILE" \
  --stack-name "$STACK_NAME" \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides \
    "EnvironmentName=${ENVIRONMENT_NAME}" \
    "GitHubOrg=${GITHUB_ORG}" \
    "GitHubRepository=${GITHUB_REPOSITORY}" \
  --region "$AWS_REGION"

echo "Stack ${STACK_NAME} deploy finished."
aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region "$AWS_REGION" \
  --query "Stacks[0].Outputs" \
  --output table
