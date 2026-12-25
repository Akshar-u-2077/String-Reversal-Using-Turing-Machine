class BalancedParenthesesPDA:

    OPENING = {
        '(': ')',
        '{': '}',
        '[': ']'
    }

    CLOSING = {
        ')': '(',
        '}': '{',
        ']': '['
    }

    ALLOWED_CHARACTERS = set(
        "abcdefghijklmnopqrstuvwxyz"
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        "0123456789"
        "+-*/%=<>!&|^~?:.,;_ "
        "\t\n\r"
    )

    def validate(self, expression):
        # Initial PDA configuration
        stack = ['Z0']
        trace = [{
            "step": 0,
            "symbol": "START",
            "operation": "Initialize stack",
            "stack": stack.copy(),
            "status": "Running"
        }]

        # Process input symbols from left to right
        for position, symbol in enumerate(expression, start=1):

            if symbol in self.OPENING:
                # Push opening bracket onto stack
                stack.append(symbol)

                operation = f"Push {symbol}"
                status = "Running"

            elif symbol in self.CLOSING:

                # Check whether a matching opening
                # bracket exists at the stack top
                if stack[-1] == self.CLOSING[symbol]:
                    stack.pop()

                    operation = f"Pop matching {self.CLOSING[symbol]}"
                    status = "Running"

                else:
                    operation = (
                        f"Mismatch: {symbol} "
                        "does not match stack top"
                    )

                    trace.append({
                        "step": position,
                        "symbol": symbol,
                        "operation": operation,
                        "stack": stack.copy(),
                        "status": "Rejected"
                    })

                    return {
                        "accepted": False,
                        "message": (
                            f"Mismatched closing bracket '{symbol}' "
                            f"at position {position}."
                        ),
                        "trace": trace
                    }

            elif symbol not in self.ALLOWED_CHARACTERS:
                operation = f"Invalid character: {symbol}"

                trace.append({
                    "step": position,
                    "symbol": symbol,
                    "operation": operation,
                    "stack": stack.copy(),
                    "status": "Rejected"
                })

                return {
                    "accepted": False,
                    "message": (
                        f"Unsupported character '{symbol}' "
                        f"at position {position}."
                    ),
                    "trace": trace
                }

            else:
                # Ordinary expression characters do not
                # change the PDA stack
                operation = "Ignore non-bracket symbol"
                status = "Running"

            trace.append({
                "step": position,
                "symbol": symbol,
                "operation": operation,
                "stack": stack.copy(),
                "status": status
            })

        # Accept only when the bottom marker remains
        if stack == ['Z0']:
            accepted = True
            message = "All brackets are balanced!"

            final_status = "Accepted"

        else:
            accepted = False
            message = "Unmatched opening brackets remain."

            final_status = "Rejected"

        trace.append({
            "step": len(expression) + 1,
            "symbol": "END",
            "operation": "Check final stack",
            "stack": stack.copy(),
            "status": final_status
        })

        return {
            "accepted": accepted,
            "message": message,
            "trace": trace
        }
