// Check that the email address uses the supported Gmail domain.
function checkEmailValidation(email) {
    // return email.includes("@gmail.com");
    if (email.includes('@')) {
        let arr = email.split('@');
        if (arr[arr.length - 1] == "gmail.com") {
            return true;
        }
    }
    return false;
}

// Use the email prefix as the account username.
function generateUsername(email) {
    return email.split('@')[0];
}

// Format today's date as YYYY-MM-DD for review records.
function getDateToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

module.exports = {
    checkEmailValidation,
    generateUsername,
    getDateToday
};
