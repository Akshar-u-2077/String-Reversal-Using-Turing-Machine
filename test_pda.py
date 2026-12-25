
from pda import BalancedParenthesesPDA

pda = BalancedParenthesesPDA()

test_cases = [
    "{[()]}",
    "((()))",
    "{a+[b*(c+d)]}",
    "([)]",
    "(((",
    "())",
    ""
]

for expression in test_cases:
    result = pda.validate(expression)

    print("Input:", repr(expression))
    print("Result:", "ACCEPTED" if result["accepted"] else "REJECTED")
    print("Message:", result["message"])
    print("-" * 40)
