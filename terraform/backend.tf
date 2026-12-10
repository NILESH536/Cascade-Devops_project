# Uncomment and configure S3 + DynamoDB for remote state locking
# terraform {
#   backend "s3" {
#     bucket         = "cascadeguard-tf-state"
#     key            = "mvp/terraform.tfstate"
#     region         = "ap-south-1"
#     dynamodb_table = "cascadeguard-tf-locks"
#     encrypt        = true
#   }
# }
