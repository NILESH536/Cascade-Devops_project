variable "aws_region" {
  type    = string
  default = "ap-south-1"
}

variable "env_name" {
  type    = string
  default = "mvp"
}

variable "instance_type" {
  type    = string
  default = "t3.micro"
}

variable "ssh_key_name" {
  type    = string
  default = "cascadeguard-key"
}
