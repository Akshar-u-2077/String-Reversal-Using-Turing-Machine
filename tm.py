class StringReversalTM:
    """Single-tape Turing Machine that reverses any string over {a, b}."""

    INPUT_ALPHABET = {"a", "b"}
    TAPE_ALPHABET = ["a", "b", "X", "Y", "#", "B"]
    START_STATE = "q0"
    FINAL_STATE = "q6"

    TRANSITIONS = {
        ("q0", "a"): ("q0", "a", "R", "edge-q0-self", "Scan right past 'a'"),
        ("q0", "b"): ("q0", "b", "R", "edge-q0-self", "Scan right past 'b'"),
        ("q0", "B"): ("q1", "#", "L", "edge-q0-q1", "Mark input end with '#' and move left"),

        ("q1", "X"): ("q1", "X", "L", "edge-q1-self", "Skip marked 'X' (a)"),
        ("q1", "Y"): ("q1", "Y", "L", "edge-q1-self", "Skip marked 'Y' (b)"),
        ("q1", "a"): ("q2", "X", "R", "edge-q1-q2", "Mark 'a' as 'X' and carry right"),
        ("q1", "b"): ("q3", "Y", "R", "edge-q1-q3", "Mark 'b' as 'Y' and carry right"),
        ("q1", "B"): ("q5", "B", "R", "edge-q1-q5", "All symbols copied; erase markers"),

        ("q2", "a"): ("q2", "a", "R", "edge-q2-self", "Carry 'a' right over 'a'"),
        ("q2", "b"): ("q2", "b", "R", "edge-q2-self", "Carry 'a' right over 'b'"),
        ("q2", "X"): ("q2", "X", "R", "edge-q2-self", "Carry 'a' right over 'X'"),
        ("q2", "Y"): ("q2", "Y", "R", "edge-q2-self", "Carry 'a' right over 'Y'"),
        ("q2", "#"): ("q2", "#", "R", "edge-q2-self", "Carry 'a' right past '#'"),
        ("q2", "B"): ("q4", "a", "L", "edge-q2-q4", "Write 'a' at blank and return left"),

        ("q3", "a"): ("q3", "a", "R", "edge-q3-self", "Carry 'b' right over 'a'"),
        ("q3", "b"): ("q3", "b", "R", "edge-q3-self", "Carry 'b' right over 'b'"),
        ("q3", "X"): ("q3", "X", "R", "edge-q3-self", "Carry 'b' right over 'X'"),
        ("q3", "Y"): ("q3", "Y", "R", "edge-q3-self", "Carry 'b' right over 'Y'"),
        ("q3", "#"): ("q3", "#", "R", "edge-q3-self", "Carry 'b' right past '#'"),
        ("q3", "B"): ("q4", "b", "L", "edge-q3-q4", "Write 'b' at blank and return left"),

        ("q4", "a"): ("q4", "a", "L", "edge-q4-self", "Return left past 'a'"),
        ("q4", "b"): ("q4", "b", "L", "edge-q4-self", "Return left past 'b'"),
        ("q4", "#"): ("q1", "#", "L", "edge-q4-q1", "Reached '#', find next unmarked"),

        ("q5", "X"): ("q5", "B", "R", "edge-q5-self", "Erase marker 'X' to 'B'"),
        ("q5", "Y"): ("q5", "B", "R", "edge-q5-self", "Erase marker 'Y' to 'B'"),
        ("q5", "#"): ("q6", "B", "R", "edge-q5-q6", "Erase '#' and halt in final state q6"),
    }

    def reverse(self, text):
        for position, ch in enumerate(text, start=1):
            if ch not in self.INPUT_ALPHABET:
                return {
                    "accepted": False,
                    "input": text,
                    "output": "",
                    "message": (
                        f"Unsupported symbol '{ch}' at position {position}. "
                        "Only 'a' and 'b' are allowed."
                    ),
                    "trace": []
                }

        tape = ["B"] + list(text) + ["B", "B"]
        head = 1
        state = self.START_STATE

        trace = [{
            "step": 0,
            "from_state": self.START_STATE,
            "state": self.START_STATE,
            "read": tape[head],
            "write": tape[head],
            "move": "START",
            "edge_id": "start",
            "rule": f"Initial state {self.START_STATE}, head at index {head}",
            "operation": "Initialize tape with input string",
            "tape": tape.copy(),
            "head": head,
            "status": "Running"
        }]

        step_num = 0
        max_steps = max(200, (len(text) + 2) * (len(text) + 4) * 3)

        while state != self.FINAL_STATE and step_num < max_steps:
            symbol = tape[head]
            transition = self.TRANSITIONS.get((state, symbol))
            if transition is None:
                return {
                    "accepted": False,
                    "input": text,
                    "output": "",
                    "message": f"No transition defined for δ({state}, {symbol}).",
                    "trace": trace
                }

            next_state, write_sym, move_dir, edge_id, description = transition
            step_num += 1

            tape[head] = write_sym
            if move_dir == "R":
                head += 1
                if head >= len(tape):
                    tape.append("B")
            elif move_dir == "L":
                head -= 1
                if head < 0:
                    tape.insert(0, "B")
                    head = 0

            rule = f"δ({state}, {symbol}) = ({next_state}, {write_sym}, {move_dir})"
            status = "Accepted" if next_state == self.FINAL_STATE else "Running"

            trace.append({
                "step": step_num,
                "from_state": state,
                "state": next_state,
                "read": symbol,
                "write": write_sym,
                "move": move_dir,
                "edge_id": edge_id,
                "rule": rule,
                "operation": description,
                "tape": tape.copy(),
                "head": head,
                "status": status
            })

            state = next_state

        reversed_output = "".join(ch for ch in tape if ch in self.INPUT_ALPHABET)

        return {
            "accepted": state == self.FINAL_STATE,
            "input": text,
            "output": reversed_output,
            "message": f"Halted in final state {self.FINAL_STATE}. Output: '{reversed_output}'",
            "trace": trace
        }
