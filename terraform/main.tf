provider "aws" {
  region = var.aws_region
}

resource "aws_vpc" "cascadeguard_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags = {
    Name = "cascadeguard-${var.env_name}-vpc"
  }
}

resource "aws_subnet" "public_subnet" {
  vpc_id                  = aws_vpc.cascadeguard_vpc.id
  cidr_block              = "10.0.1.0/24"
  map_public_ip_on_launch = true
  tags = {
    Name = "cascadeguard-${var.env_name}-public"
  }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.cascadeguard_vpc.id
}

resource "aws_security_group" "app_sg" {
  name        = "cascadeguard-${var.env_name}-sg"
  description = "Allow SSH, HTTP, and API traffic"
  vpc_id      = aws_vpc.cascadeguard_vpc.id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 5000
    to_port     = 5000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_key_pair" "deployer" {
  key_name   = var.ssh_key_name
  public_key = file("~/.ssh/${var.ssh_key_name}.pub")

  tags = {
    Name        = "cascadeguard-${var.env_name}-key"
    Environment = var.env_name
  }
}

resource "aws_instance" "app_server" {
  ami                    = "ami-0f5ee92e2d63afc18"
  instance_type          = var.instance_type
  subnet_id              = aws_subnet.public_subnet.id
  vpc_security_group_ids = [aws_security_group.app_sg.id]
  key_name               = var.ssh_key_name

  tags = {
    Name = "cascadeguard-${var.env_name}-ec2"
  }
}
