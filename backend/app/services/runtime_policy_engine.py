from typing import Dict, Any

class RuntimePolicyEngine:
    """Configurable rule engine to evaluate operational SRE conditions and decide execution strategy."""

    @classmethod
    def evaluate_policy(
        cls,
        severity: str,
        environment: str,
        logs_length: int,
        budget_exceeded: bool
    ) -> Dict[str, Any]:
        # Evaluates conditions hierarchically
        policy_applied = "Default Fallback Policy"
        strategy = "Balanced Mode"
        reason_list = []
        
        # 1. Budget check (highest priority override)
        if budget_exceeded:
            policy_applied = "Budget Limits Exceeded Policy"
            strategy = "Fast Mode"
            reason_list.append("Daily budget limit reached")
            
        # 2. Production priority check
        elif environment.lower() in ["prod", "production"]:
            policy_applied = "Enterprise Production SLA Policy"
            strategy = "Premium Mode"
            reason_list.append("Production environment detected")
            
        # 3. Severity peak check
        elif severity.lower() in ["critical", "fatal"]:
            policy_applied = "Critical Severity Peak Policy"
            strategy = "Premium Mode"
            reason_list.append("Critical severity requires deep reasoning")
            
        # 4. Log volume size check
        elif logs_length > 4000:
            policy_applied = "Large Logs Volume Policy"
            strategy = "Balanced Mode"
            reason_list.append("Log payload exceeds size boundaries (balanced routing)")
            
        # 5. Development/Staging environment check
        elif environment.lower() in ["dev", "development", "staging"]:
            policy_applied = "Development Cost Optimization Policy"
            strategy = "Fast Mode"
            reason_list.append("Non-production environment")
            
        else:
            reason_list.append("Standard default routing mode")

        return {
            "policy_name": policy_applied,
            "strategy": strategy,
            "reasons": reason_list
        }
