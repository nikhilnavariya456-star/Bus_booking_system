/**
 * Login Module for Bus Booking System
 * 
 * Logic Requirements:
 * 1. If username or password is empty -> return "Required fields"
 * 2. If user does not exist in the database -> return "User not found"
 * 3. If password is incorrect -> return "Invalid password"
 * 4. If everything is correct -> return "Login success"
 * 
 * Additional Logic:
 * - Email format validation
 */

// Mock Database
const mockDB = [
    { username: "john_doe", email: "john@example.com", password: "SecurePassword123!" },
    { username: "admin", email: "admin@busbooking.com", password: "Admin@Login99" }
];

/**
 * Validates if a string is a valid email format
 * @param {string} email 
 * @returns {boolean}
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Login function
 * @param {string} identifier - Username or Email
 * @param {string} password - User password
 * @returns {string} - Status message
 */
function login(identifier, password) {
    // 1. Check for empty fields
    if (!identifier || !password || identifier.trim() === "" || password.trim() === "") {
        return "Required fields";
    }

    // 2. Validate email format if the identifier looks like an email
    if (identifier.includes("@") && !isValidEmail(identifier)) {
        return "Invalid email format";
    }

    // 3. Find user in mock database
    const user = mockDB.find(u => u.username === identifier || u.email === identifier);

    if (!user) {
        return "User not found";
    }

    // 4. Check password
    if (user.password !== password) {
        return "Invalid password";
    }

    // 5. Success
    return "Login success";
}

module.exports = { login };