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
            "status": "Running",
            "from_state": "q0",
            "state": "q1",
            "transition_id": "t_init",
            "stack_top": "ε",
            "rule": "δ(q0, ε, ε) → (q1, Z0)"
        }]

        # Process input symbols from left to right
        for position, symbol in enumerate(expression, start=1):
            stack_top = stack[-1]

            if symbol in self.OPENING:
                # Push opening bracket onto stack
                stack.append(symbol)

                operation = f"Push {symbol}"
                status = "Running"
                next_state = "q1"
                transition_id = "t_push"
                rule = f"δ(q1, {symbol}, {stack_top}) → (q1, {symbol}{stack_top})"

            elif symbol in self.CLOSING:

                # Check whether a matching opening
                # bracket exists at the stack top
                if stack[-1] == self.CLOSING[symbol]:
                    stack.pop()

                    operation = f"Pop matching {self.CLOSING[symbol]}"
                    status = "Running"
                    next_state = "q1"
                    transition_id = "t_pop"
                    rule = f"δ(q1, {symbol}, {stack_top}) → (q1, ε)"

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
                        "status": "Rejected",
                        "from_state": "q1",
                        "state": "q_reject",
                        "transition_id": "t_mismatch",
                        "stack_top": stack_top,
                        "rule": f"δ(q1, {symbol}, {stack_top}) → (q_reject, {stack_top})"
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
                    "status": "Rejected",
                    "from_state": "q1",
                    "state": "q_reject",
                    "transition_id": "t_invalid",
                    "stack_top": stack_top,
                    "rule": f"δ(q1, {symbol}, {stack_top}) → (q_reject, {stack_top})"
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
                next_state = "q1"
                transition_id = "t_ignore"
                rule = f"δ(q1, {symbol}, {stack_top}) → (q1, {stack_top})"

            trace.append({
                "step": position,
                "symbol": symbol,
                "operation": operation,
                "stack": stack.copy(),
                "status": status,
                "from_state": "q1",
                "state": next_state,
                "transition_id": transition_id,
                "stack_top": stack_top,
                "rule": rule
            })

        # Accept only when the bottom marker remains
        stack_top = stack[-1]
        if stack == ['Z0']:
            accepted = True
            message = "All brackets are balanced!"
            final_status = "Accepted"
            final_state = "q_accept"
            transition_id = "t_accept"
            rule = "δ(q1, ε, Z0) → (q_accept, Z0)"

        else:
            accepted = False
            message = "Unmatched opening brackets remain."
            final_status = "Rejected"
            final_state = "q_reject"
            transition_id = "t_unmatched"
            rule = f"δ(q1, ε, {stack_top}) → (q_reject, {stack_top})"

        trace.append({
            "step": len(expression) + 1,
            "symbol": "END",
            "operation": "Check final stack",
            "stack": stack.copy(),
            "status": final_status,
            "from_state": "q1",
            "state": final_state,
            "transition_id": transition_id,
            "stack_top": stack_top,
            "rule": rule
        })

        return {
            "accepted": accepted,
            "message": message,
            "trace": trace
        }
