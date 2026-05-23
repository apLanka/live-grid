FROM grafana/grafana:10.2.2

# Copy provisioning configuration (datasources and dashboards loading configs)
COPY provisioning /etc/grafana/provisioning

# Copy actual JSON dashboard definition files
COPY dashboards /var/lib/grafana/dashboards
