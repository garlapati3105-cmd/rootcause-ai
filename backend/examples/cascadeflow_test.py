import os
import asyncio
import sys

# Configure standard output encoding for Windows PowerShell environment
sys.stdout.reconfigure(encoding='utf-8')

# Ensure we have a GROQ_API_KEY for testing
if not os.environ.get("GROQ_API_KEY"):
    print("GROQ_API_KEY environment variable is not set. Please set it before running this script.")
    sys.exit(1)

import cascadeflow
from cascadeflow import ModelConfig, CascadeAgent

async def main():
    print("====================================================")
    print("STARTING STANDALONE CASCADEFLOW VERIFICATION")
    print("====================================================")
    
    # 1. Define ModelConfigs for Cascade (Groq models)
    m1 = ModelConfig(
        name="llama-3.1-8b-instant",
        provider="groq",
        quality_score=0.7,
        supports_tools=True,
        cost=0.00000005  # input/output token cost estimation
    )
    
    m2 = ModelConfig(
        name="llama-3.3-70b-versatile",
        provider="groq",
        quality_score=0.9,
        supports_tools=True,
        cost=0.00000059
    )
    
    # 2. Instantiate the CascadeAgent
    print("Initializing CascadeAgent...")
    agent = CascadeAgent(models=[m1, m2], enable_cascade=True, verbose=True)
    
    # 3. Define messages payload
    messages = [
        {"role": "system", "content": "You are a senior DevOps SRE helper. Respond briefly."},
        {"role": "user", "content": "Explain why Redis connection limit error occurs."}
    ]
    
    # 4. Execute the workflow
    print("Executing cascade query...")
    try:
        result = await agent.run(messages, max_tokens=1000, temperature=0.0)
        res_dict = result.to_dict()
        
        print("\n--- Execution Successful ---")
        print(f"Content Output: {res_dict['content'][:150]}...")
        print(f"Model Used: {res_dict['model_used']}")
        print(f"Routing Strategy: {res_dict['routing_strategy']}")
        print(f"Complexity Detected: {res_dict['complexity']}")
        print(f"Total Cost: ${res_dict['total_cost']:.8f}")
        print(f"Latency: {res_dict['latency_ms']:.2f}ms")
        
        print("\n====================================================")
        print("SUCCESS - CASCADEFLOW STANDALONE WORKS!")
        print("====================================================")
        
    except Exception as e:
        print(f"\nERROR - Cascadeflow Execution Failed: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
