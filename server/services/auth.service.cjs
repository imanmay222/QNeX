const User = require('../models/user.cjs');
const bcrypt = require('bcrypt');
const saltRounds = 10;
const {
    checkEmailValidation,
    generateUsername
} = require('../utils/helper.cjs');

// Validate signup details and save the new user record.
async function saveUser({ Name, Email, Password }) {
    const preUserName = '';
    console.log('Preusername' + preUserName);
    const userRes = await User.find({ email: Email });

    // Reject duplicate accounts before validating or saving credentials.
    if (!userRes.length) {
        let hashPass = '';
        const emailValidation = checkEmailValidation(Email);
        console.log(emailValidation);

        if (emailValidation == true) {
            const userName = generateUsername(Email);
            hashPass = await bcrypt.hash(Password, saltRounds);
            const user1 = new User({
                name: Name,
                email: Email,
                password: hashPass,
                username: userName
            });
            await user1.save();
            console.log('User Signed Up!!');
            return {
                message: 'User saved successfully',
                flag: 'success',
                userCookie: preUserName,
                login: 'true',
                username: userName,
                name: Name
            };
        }

        return { message: 'Email is Invalid ! ', flag: 'error' };
    }

    return { message: 'User already exists ! ' };
}

// Find the account and compare its stored password hash.
async function loginUser({ Username, Password }) {
    let flag = 0;
    const userRes = await User.find({ username: Username });

    if (userRes.length) {
        const hashPass = userRes[0].password;
        console.log(hashPass);
        const result = await bcrypt.compare(Password, hashPass);

        if (result) {
            flag = 1;
            console.log('User logged in successfully');
            return {
                message: 'User Logged in Successfully',
                flag,
                login: 'true',
                name: userRes[0].name,
                username: userRes[0].username
            };
        }

        return { message: 'Password is incorrect ! ', flag: 0 };
    }

    return { message: 'Username is incorrect ! ', flag: 0 };
}

// Return the existing response based on the supplied login flag.
async function authenticate(check) {
    if (check) {
        console.log(check);
    }

    console.log('Authenticate Route hitted.');
    if (check !== 'true') {
        return { data: 'User not logged In', flag: 'false' };
    }

    return { data: 'User logged In', flag: 'true' };
}

module.exports = { saveUser, loginUser, authenticate };
