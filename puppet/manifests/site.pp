# CascadeGuard Steady-State Enforcement (Puppet)
# Enforces package versions, required services, and baseline OS hardening.

node default {
  package { 'docker.io':
    ensure => installed,
  }

  service { 'docker':
    ensure  => running,
    enable  => true,
    require => Package['docker.io'],
  }

  package { 'ufw':
    ensure => installed,
  }
}
