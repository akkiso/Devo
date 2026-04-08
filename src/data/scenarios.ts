export type Severity = "high" | "medium" | "low";
export type Category = "Kubernetes" | "Docker" | "CI/CD" | "AWS" | "Monitoring" | "Database" | "Networking";
export type Difficulty = "Junior" | "Mid" | "Senior" | "Staff";

export interface CommandResponse {
  command: string;
  response: string;
}

export interface ScenarioStep {
  id: string;
  title: string;
  narrative: string;
  severity: Severity;
  category: Category;
  difficulty: Difficulty;
  points: number;
  timeLimit: number; // seconds
  options: { id: string; text: string; isCorrect: boolean }[];
  commands: CommandResponse[];
  initialOutput: string[];
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: Category;
  difficulty: Difficulty;
  points: number;
  timeLimit: number;
  steps: ScenarioStep[];
}

export const scenarios: Scenario[] = [
  {
    id: "k8s-pod-crashloop",
    title: "Kubernetes Pod CrashLoopBackOff",
    description: "Production pods are continuously crashing. Diagnose and resolve the issue before SLA breach.",
    severity: "high",
    category: "Kubernetes",
    difficulty: "Senior",
    points: 500,
    timeLimit: 300,
    steps: [
      {
        id: "step-1",
        title: "Initial Triage",
        narrative: `**INCIDENT ALERT — P0**\n\nAt 14:32 UTC, PagerDuty triggered a P0 alert: \`payment-service\` pods in the \`production\` namespace are stuck in **CrashLoopBackOff**. The payment processing pipeline is completely down. 47 customers are affected.\n\nSRE on-call has been paged. Your job is to diagnose and remediate within SLA.\n\n**Observable symptoms:**\n- 3/3 pods in CrashLoopBackOff\n- Restart count: 28 in last 15 minutes\n- No recent deployments logged\n- Alerts firing: high error rate, latency spike`,
        severity: "high",
        category: "Kubernetes",
        difficulty: "Senior",
        points: 150,
        timeLimit: 180,
        options: [
          { id: "a", text: "Roll back the last deployment immediately without investigation", isCorrect: false },
          { id: "b", text: "Check pod logs and describe the crashing pods to identify root cause", isCorrect: true },
          { id: "c", text: "Scale up replica count to reduce user impact while investigating", isCorrect: false },
          { id: "d", text: "Restart the nodes the pods are scheduled on", isCorrect: false },
        ],
        commands: [
          { command: "kubectl get pods -n production", response: "NAME                              READY   STATUS             RESTARTS   AGE\npayment-service-7d9f4b8c9-k2xp4   0/1     CrashLoopBackOff   28         47m\npayment-service-7d9f4b8c9-m8qr7   0/1     CrashLoopBackOff   28         47m\npayment-service-7d9f4b8c9-pnw2k   0/1     CrashLoopBackOff   27         47m" },
          { command: "kubectl logs payment-service-7d9f4b8c9-k2xp4 -n production --previous", response: "2024-01-15T14:31:58Z INFO  Starting payment-service v2.4.1\n2024-01-15T14:31:58Z INFO  Connecting to database...\n2024-01-15T14:31:59Z ERROR Failed to connect to postgres: connection refused (postgres:5432)\n2024-01-15T14:31:59Z ERROR Database connection failed after 3 retries\n2024-01-15T14:32:00Z FATAL Shutting down: required dependency unavailable\nexit status 1" },
          { command: "kubectl describe pod payment-service-7d9f4b8c9-k2xp4 -n production", response: "Name:         payment-service-7d9f4b8c9-k2xp4\nNamespace:    production\nNode:         ip-10-0-1-45/10.0.1.45\nStatus:       Running\nContainers:\n  payment-service:\n    Image:         company/payment-service:v2.4.1\n    Last State:    Terminated\n      Reason:      Error\n      Exit Code:   1\n    Ready:         False\n    Restart Count: 28\nEnvironment:\n  DB_HOST:     postgres\n  DB_PORT:     5432\n  DB_NAME:     payments\nConditions:\n  Ready  False" },
          { command: "kubectl get svc postgres -n production", response: "Error from server (NotFound): services \"postgres\" not found" },
        ],
        initialOutput: [
          "$ # Welcome to IncidentIQ Terminal — Incident #P0-2024-0115",
          "$ # Time: 14:32:47 UTC | Environment: production | Cluster: us-east-1-prod",
          "$ ",
        ],
      },
      {
        id: "step-2",
        title: "Root Cause Analysis",
        narrative: `**Root cause identified:** The \`postgres\` service is missing from the \`production\` namespace. Logs confirm the payment service cannot connect to its database dependency.\n\nFurther investigation reveals:\n- The PostgreSQL service was accidentally deleted during a namespace cleanup 52 minutes ago\n- The StatefulSet still exists with data intact\n- No automated service recreation policy was in place\n\n**You need to restore connectivity. What is the correct remediation path?**`,
        severity: "high",
        category: "Kubernetes",
        difficulty: "Senior",
        points: 200,
        timeLimit: 120,
        options: [
          { id: "a", text: "Redeploy the entire postgres StatefulSet from scratch", isCorrect: false },
          { id: "b", text: "Recreate only the postgres Service object to re-expose the existing StatefulSet", isCorrect: true },
          { id: "c", text: "Update payment-service to use a hardcoded IP instead of the service DNS name", isCorrect: false },
          { id: "d", text: "Migrate to an external RDS instance to avoid future K8s service issues", isCorrect: false },
        ],
        commands: [
          { command: "kubectl get statefulset postgres -n production", response: "NAME       READY   AGE\npostgres   1/1     45d" },
          { command: "kubectl get pvc -n production", response: "NAME                STATUS   VOLUME               CAPACITY   ACCESS MODES   STORAGECLASS\npostgres-data-0     Bound    pvc-8f2a1b3c-4d5e    50Gi       RWO            gp3" },
          { command: "kubectl apply -f postgres-service.yaml -n production", response: "service/postgres created" },
          { command: "kubectl get pods -n production -w", response: "NAME                              READY   STATUS             RESTARTS   AGE\npayment-service-7d9f4b8c9-k2xp4   0/1     CrashLoopBackOff   31         53m\npayment-service-7d9f4b8c9-m8qr7   0/1     Running            0          10s\npayment-service-7d9f4b8c9-pnw2k   0/1     Running            0          12s\npayment-service-7d9f4b8c9-k2xp4   1/1     Running            0          25s\n✅ All pods healthy. Payment service restored." },
        ],
        initialOutput: [
          "$ # Continuing incident investigation...",
          "$ # PostgreSQL service missing — data intact",
          "$ ",
        ],
      },
    ],
  },
  {
    id: "aws-ec2-high-cpu",
    title: "AWS EC2 High CPU — API Degradation",
    description: "API response times have spiked to 12s P99. EC2 instances showing 98% CPU utilization.",
    severity: "high",
    category: "AWS",
    difficulty: "Mid",
    points: 350,
    timeLimit: 240,
    steps: [
      {
        id: "step-1",
        title: "AWS Performance Triage",
        narrative: `**INCIDENT — HIGH SEVERITY**\n\nAt 09:15 UTC, Datadog alerted on sustained high CPU across the \`api-gateway\` ASG (Auto Scaling Group). P99 latency has climbed from 120ms to 12,000ms over 20 minutes.\n\n**Current state:**\n- 6 EC2 instances at 98–100% CPU\n- ASG min: 3, max: 8, current: 6\n- No new deployment in last 6 hours\n- CloudWatch: unusual spike in \`RequestCount\` on ALB\n- Cost anomaly: 3x normal compute spend in last hour`,
        severity: "high",
        category: "AWS",
        difficulty: "Mid",
        points: 200,
        timeLimit: 180,
        options: [
          { id: "a", text: "Immediately increase ASG max capacity and trigger scale-out", isCorrect: false },
          { id: "b", text: "Check ALB access logs and CloudWatch metrics to identify if this is a traffic spike or compute-heavy request issue", isCorrect: true },
          { id: "c", text: "Terminate the highest-CPU instances to force replacements", isCorrect: false },
          { id: "d", text: "Enable enhanced networking on all instances", isCorrect: false },
        ],
        commands: [
          { command: "aws cloudwatch get-metric-statistics --namespace AWS/ApplicationELB --metric-name RequestCount", response: "{\n  \"Datapoints\": [\n    {\"Timestamp\": \"2024-01-15T09:00:00Z\", \"Sum\": 1240.0},\n    {\"Timestamp\": \"2024-01-15T09:05:00Z\", \"Sum\": 1189.0},\n    {\"Timestamp\": \"2024-01-15T09:10:00Z\", \"Sum\": 94821.0},\n    {\"Timestamp\": \"2024-01-15T09:15:00Z\", \"Sum\": 98432.0}\n  ]\n}" },
          { command: "aws logs filter-log-events --log-group-name /aws/alb/api-gateway --filter-pattern '\"POST /api/report\"'", response: "Events: 94,218 matches in last 10 minutes\nSource IPs: 203.0.113.45 (62,140 requests), 198.51.100.22 (31,978 requests)\nPattern: Identical POST body, 2s avg processing time each\n⚠️  Potential DDoS / runaway automation detected" },
        ],
        initialOutput: [
          "$ # AWS Incident Response Terminal",
          "$ # Region: us-east-1 | Account: prod-123456789",
          "$ ",
        ],
      },
    ],
  },
  {
    id: "docker-oom-kill",
    title: "Container OOMKilled in Production",
    description: "Node.js containers are being OOMKilled every 30 minutes. Memory leak suspected.",
    severity: "medium",
    category: "Docker",
    difficulty: "Mid",
    points: 300,
    timeLimit: 240,
    steps: [
      {
        id: "step-1",
        title: "Memory Leak Investigation",
        narrative: `**INCIDENT — MEDIUM SEVERITY**\n\nThe \`user-service\` containers have been OOMKilled 8 times in the last 4 hours. Each container runs for approximately 30 minutes before being killed by the kernel OOM killer.\n\n**Observations:**\n- Memory limit: 512Mi\n- Typical startup memory: ~180Mi\n- Memory at time of kill: 512Mi (limit hit)\n- No memory limit increase in recent config changes\n- Deployed new version (v3.2.0) 4 hours ago`,
        severity: "medium",
        category: "Docker",
        difficulty: "Mid",
        points: 300,
        timeLimit: 240,
        options: [
          { id: "a", text: "Immediately increase memory limits to 2Gi to stop OOMKills", isCorrect: false },
          { id: "b", text: "Profile the v3.2.0 build for memory leaks and compare heap usage with v3.1.9", isCorrect: true },
          { id: "c", text: "Restart containers on a cron every 25 minutes to prevent OOMKill", isCorrect: false },
          { id: "d", text: "Switch to a larger EC2 instance type with more available memory", isCorrect: false },
        ],
        commands: [
          { command: "docker stats user-service --no-stream", response: "CONTAINER ID   NAME           CPU %   MEM USAGE / LIMIT   MEM %   NET I/O\na3f8c2e1b9d4   user-service   45.2%   489MiB / 512MiB     95.5%   2.4GB / 1.1GB" },
          { command: "docker exec user-service node --expose-gc -e 'gc(); console.log(process.memoryUsage())'", response: "{\n  rss: 498237440,\n  heapTotal: 422313984,\n  heapUsed: 401829816,\n  external: 12847293,\n  arrayBuffers: 8388608\n}\n⚠️  heapUsed is 95% of heapTotal — likely memory leak" },
        ],
        initialOutput: [
          "$ # Docker Investigation Terminal",
          "$ # Host: prod-worker-03 | Monitoring OOMKill events",
          "$ ",
        ],
      },
    ],
  },
  {
    id: "cicd-pipeline-failure",
    title: "CI/CD Pipeline Blocking All Releases",
    description: "GitHub Actions pipeline failing at test stage. 12 PRs blocked. Release freeze in effect.",
    severity: "medium",
    category: "CI/CD",
    difficulty: "Junior",
    points: 200,
    timeLimit: 180,
    steps: [
      {
        id: "step-1",
        title: "Pipeline Debug",
        narrative: `**INCIDENT — RELEASE BLOCKED**\n\nAll CI/CD pipelines started failing at 11:05 UTC. The test suite is exiting with code 137 (SIGKILL). No code changes were pushed around that time.\n\n**Impact:**\n- 12 PRs blocked from merging\n- Release scheduled for 14:00 UTC is at risk\n- Engineers unable to deploy hotfixes\n\n**Environment:**\n- GitHub Actions runners: ubuntu-latest\n- Test runner: Jest\n- Failure stage: Integration tests`,
        severity: "medium",
        category: "CI/CD",
        difficulty: "Junior",
        points: 200,
        timeLimit: 180,
        options: [
          { id: "a", text: "Cancel all pipeline runs and re-trigger them manually", isCorrect: false },
          { id: "b", text: "Examine runner resource limits — exit code 137 indicates OOM kill, check test memory usage", isCorrect: true },
          { id: "c", text: "Roll back the test runner version to the previous week's image", isCorrect: false },
          { id: "d", text: "Skip integration tests temporarily to unblock the release", isCorrect: false },
        ],
        commands: [
          { command: "gh run list --workflow ci.yml --limit 5", response: "STATUS   TITLE                    BRANCH          DURATION  ID\nfailed   fix: auth token refresh   main            3m12s     8842930\nfailed   feat: user dashboard      feature/dash    3m08s     8842891\nfailed   chore: deps update        dependabot/...  3m15s     8842847\nfailed   fix: payment webhook      hotfix/pay      3m11s     8842812\nfailed   test: add coverage        coverage/e2e    3m09s     8842799" },
          { command: "gh run view 8842930 --log-failed", response: "TIMESTAMP            LEVEL    MESSAGE\n2024-01-15T11:08:41Z info     Running integration test suite...\n2024-01-15T11:11:52Z error    Killed\n2024-01-15T11:11:52Z error    npm ERR! code ELIFECYCLE\n2024-01-15T11:11:52Z error    npm ERR! errno 137\n---\nRunner memory: 7.8GB / 7.0GB limit\n⚠️  Tests exceeded runner memory limit — OOM kill" },
        ],
        initialOutput: [
          "$ # CI/CD Investigation Terminal",
          "$ # GitHub Actions | Repo: company/platform",
          "$ ",
        ],
      },
    ],
  },
  {
    id: "k8s-network-policy",
    title: "Kubernetes Network Policy Blocking Traffic",
    description: "Microservice communication broken after network policy update. Services cannot reach each other.",
    severity: "medium",
    category: "Kubernetes",
    difficulty: "Senior",
    points: 450,
    timeLimit: 300,
    steps: [
      {
        id: "step-1",
        title: "Network Connectivity Debug",
        narrative: `**INCIDENT — SERVICE MESH FAILURE**\n\nAfter a security team change to network policies at 16:20 UTC, multiple services in the \`platform\` namespace can no longer communicate. The change was intended to restrict external traffic, but appears to have broken inter-service communication as well.\n\n**Broken service paths:**\n- \`order-service\` → \`inventory-service\` (timeout)\n- \`order-service\` → \`payment-service\` (connection refused)\n- \`api-gateway\` → \`order-service\` (timeout)\n\n**All services were healthy before the policy change.**`,
        severity: "medium",
        category: "Kubernetes",
        difficulty: "Senior",
        points: 450,
        timeLimit: 300,
        options: [
          { id: "a", text: "Delete all NetworkPolicy objects in the namespace to restore connectivity immediately", isCorrect: false },
          { id: "b", text: "Inspect the applied NetworkPolicy and add ingress rules to allow inter-service communication within the namespace", isCorrect: true },
          { id: "c", text: "Move all services to a new namespace without network policies", isCorrect: false },
          { id: "d", text: "Enable service mesh (Istio) to bypass network policies", isCorrect: false },
        ],
        commands: [
          { command: "kubectl get networkpolicy -n platform", response: "NAME                     POD-SELECTOR     AGE\ndefault-deny-all         <none>           4m\nallow-external-ingress   app=api-gateway  4m" },
          { command: "kubectl describe networkpolicy default-deny-all -n platform", response: "Name:         default-deny-all\nNamespace:    platform\nPodSelector:  <none> (Allowing the specific traffic to all pods in this namespace)\nPolicyTypes:\n  Ingress\n  Egress\nIngress: <none> (no ingress allowed)\nEgress: <none> (no egress allowed)\n\n⚠️  This policy denies ALL ingress AND egress — inter-service communication is blocked" },
        ],
        initialOutput: [
          "$ # Kubernetes Network Investigation",
          "$ # Namespace: platform | Cluster: us-east-1-prod",
          "$ ",
        ],
      },
    ],
  },
  {
    id: "monitoring-alert-storm",
    title: "Alert Storm — 200+ PagerDuty Alerts",
    description: "Monitoring system generating hundreds of false positive alerts. On-call engineer alert fatigue.",
    severity: "low",
    category: "Monitoring",
    difficulty: "Mid",
    points: 250,
    timeLimit: 200,
    steps: [
      {
        id: "step-1",
        title: "Alert Triage and Suppression",
        narrative: `**INCIDENT — ALERT FATIGUE**\n\nThe on-call engineer received 247 PagerDuty alerts between 02:00 and 03:00 UTC. Post-analysis shows 94% were false positives caused by a misconfigured Prometheus alerting rule that fires on transient CPU spikes during scheduled batch jobs.\n\n**Business impact:**\n- Engineer woken 3 times unnecessarily\n- Real P0 alert buried at 02:47 UTC and missed for 18 minutes\n- Alert fatigue risk increasing\n\n**Your task:** Fix the alerting rule to eliminate false positives.`,
        severity: "low",
        category: "Monitoring",
        difficulty: "Mid",
        points: 250,
        timeLimit: 200,
        options: [
          { id: "a", text: "Disable CPU alerts entirely during batch job windows", isCorrect: false },
          { id: "b", text: "Add a `for: 5m` duration clause to require sustained CPU elevation before alerting, add batch job label exclusion", isCorrect: true },
          { id: "c", text: "Increase the alert threshold from 80% to 99% to reduce noise", isCorrect: false },
          { id: "d", text: "Mute all alerts between 00:00 and 06:00 UTC", isCorrect: false },
        ],
        commands: [
          { command: "promtool check rules alerts.yml", response: "Checking alerts.yml\n  SUCCESS: 8 rules found\n\nWARNING: Rule 'HighCPU' missing 'for' duration — will fire on transient spikes\nWARNING: Rule 'HighCPU' no label selectors — batch job pods included" },
          { command: "kubectl get cronjob -n production -o wide", response: "NAME              SCHEDULE      TIMEZONE   SUSPEND   ACTIVE   LAST SCHEDULE\nbatch-reporter    0 2 * * *     UTC        False     0        15h\nbatch-sync        30 2 * * *    UTC        False     0        14h\nbatch-cleanup     0 3 * * *     UTC        False     0        14h\n# These jobs spike CPU at exactly 02:00, 02:30, 03:00 UTC daily" },
        ],
        initialOutput: [
          "$ # Monitoring Investigation Terminal",
          "$ # Prometheus | Alertmanager | PagerDuty integration",
          "$ ",
        ],
      },
    ],
  },
];

export const scenarioCategories: Category[] = ["Kubernetes", "Docker", "CI/CD", "AWS", "Monitoring", "Database", "Networking"];
