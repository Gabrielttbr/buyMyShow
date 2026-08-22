#!/usr/bin/env bash
set -euo pipefail

# Deploy the BuyMyShow CloudFormation nested stacks.
#
# Usage:
#   ./infrastructure/deploy.sh              # EnvironmentName=dev
#   ./infrastructure/deploy.sh staging
#   AWS_REGION=sa-east-1 ./infrastructure/deploy.sh prod
#
# After the first deploy the ECR repository is empty, so DesiredCount stays 0.
# Build and push the application image, then redeploy or scale the service:
#   aws ecr get-login-password --region "$AWS_REGION" \
#     | docker login --username AWS --password-stdin "$REPOSITORY_URI"
#   docker build -t "$REPOSITORY_URI:latest" .
#   docker push "$REPOSITORY_URI:latest"
#   aws ecs update-service --cluster "$CLUSTER" --service "$SERVICE" \
#     --desired-count 1 --force-new-deployment

ENVIRONMENT_NAME="${1:-dev}"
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
  echo "Set AWS_REGION (for example: export AWS_REGION=sa-east-1)" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_TEMPLATE="${SCRIPT_DIR}/00-root.yml"
STACK_NAME="buymyshow-${ENVIRONMENT_NAME}"
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
ARTIFACT_BUCKET="buymyshow-cfn-artifacts-${ACCOUNT_ID}-${AWS_REGION}"
PACKAGED_TEMPLATE="$(mktemp /tmp/buymyshow-packaged.XXXXXX.yml)"
cleanup() {
  rm -f "$PACKAGED_TEMPLATE"
}
trap cleanup EXIT

if ! aws s3api head-bucket --bucket "$ARTIFACT_BUCKET" 2>/dev/null; then
  echo "Creating artifact bucket s3://${ARTIFACT_BUCKET}"
  if [[ "$AWS_REGION" == "us-east-1" ]]; then
    aws s3api create-bucket --bucket "$ARTIFACT_BUCKET" --region "$AWS_REGION"
  else
    aws s3api create-bucket \
      --bucket "$ARTIFACT_BUCKET" \
      --region "$AWS_REGION" \
      --create-bucket-configuration LocationConstraint="$AWS_REGION"
  fi

  aws s3api put-public-access-block \
    --bucket "$ARTIFACT_BUCKET" \
    --public-access-block-configuration \
      BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

  aws s3api put-bucket-encryption \
    --bucket "$ARTIFACT_BUCKET" \
    --server-side-encryption-configuration \
      '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"},"BucketKeyEnabled":true}]}'

  aws s3api put-bucket-versioning \
    --bucket "$ARTIFACT_BUCKET" \
    --versioning-configuration Status=Enabled
fi

echo "Packaging nested templates to s3://${ARTIFACT_BUCKET}"
aws cloudformation package \
  --template-file "$ROOT_TEMPLATE" \
  --s3-bucket "$ARTIFACT_BUCKET" \
  --s3-prefix "${STACK_NAME}" \
  --output-template-file "$PACKAGED_TEMPLATE" \
  --region "$AWS_REGION"

DESIRED_COUNT=0
REPOSITORY_NAME="buymyshow-${ENVIRONMENT_NAME}"
if IMAGE_COUNT="$(aws ecr describe-images \
  --repository-name "$REPOSITORY_NAME" \
  --region "$AWS_REGION" \
  --query "length(imageDetails)" \
  --output text 2>/dev/null)" && [[ "$IMAGE_COUNT" != "None" && "$IMAGE_COUNT" -gt 0 ]]; then
  DESIRED_COUNT=1
fi

echo "Deploying stack ${STACK_NAME} in ${AWS_REGION} (DesiredCount=${DESIRED_COUNT})"
aws cloudformation deploy \
  --template-file "$PACKAGED_TEMPLATE" \
  --stack-name "$STACK_NAME" \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides \
    "EnvironmentName=${ENVIRONMENT_NAME}" \
    "DesiredCount=${DESIRED_COUNT}" \
  --region "$AWS_REGION"

echo "Stack ${STACK_NAME} deploy finished."
aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region "$AWS_REGION" \
  --query "Stacks[0].Outputs" \
  --output table
