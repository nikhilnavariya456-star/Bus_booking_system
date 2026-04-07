/**
 * Test Suite for Login Module
 * Runs scenarios provided in requirements
 */

const { login } = require('./login-module');

const testCases = [
    {
        name: "TC1: Correct username & password",
        input: ["john_doe", "SecurePassword123!"],
        expected: "Login success"
    },
    {
        name: "TC2: Correct username but wrong password",
        input: ["john_doe", "WrongPass1"],
        expected: "Invalid password"
    },
    {
        name: "TC3: User does not exist",
        input: ["non_existent_user", "SomePass123"],
        expected: "User not found"
    },
    {
        name: "TC4: Empty username and password",
        input: ["", ""],
        expected: "Required fields"
    },
    {
        name: "TC5: Invalid email format",
        input: ["invalid-email@", "SomePass123"], // Modified to trigger email validation
        expected: "Invalid email format"
    },
    {
        name: "TC6: Password contains special characters",
        input: ["admin", "Admin@Login99"],
        expected: "Login success"
    }
];

function runTests() {
    console.log("Starting Tests...");
    let passed = 0;
    testCases.forEach(tc => {
        const actual = login(tc.input[0], tc.input[1]);
        if (actual === tc.expected) {
            console.log(`PASS: ${tc.name}`);
            passed++;
        } else {
            console.log(`FAIL: ${tc.name} | Expected: ${tc.expected} | Actual: ${actual}`);
        }
    });
    console.log(`Result: ${passed}/${testCases.length}`);
}

runTests();
