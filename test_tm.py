from tm import StringReversalTM

tm = StringReversalTM()

test_cases = [
    "a",
    "b",
    "ab",
    "aab",
    "abba",
    "aaabbb",
    "bababa",
    "",
]

for text in test_cases:
    result = tm.reverse(text)
    expected = text[::-1]
    assert result["accepted"] is True, f"Expected accepted for {text!r}"
    assert result["output"] == expected, f"Expected {expected!r}, got {result['output']!r}"
    print(f"Input: {text!r:10} -> Output: {result['output']!r:10} | Steps: {len(result['trace']) - 1} | PASSED")

invalid = tm.reverse("abc")
assert invalid["accepted"] is False
print(f"Invalid input 'abc' -> REJECTED ({invalid['message']}) | PASSED")
