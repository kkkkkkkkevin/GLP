/**
 * An email address contains following parts
 * 1 [A-Z] [a-z] [0-9] _ - . [+]
 * 2 @
 * 3 [A-Z] [a-z] [0-9] _ - . [+]
 * 4 .
 * 5 [A-Z] [a-z] {2, 4}
 *
 * @param {string} value
 * @returns {boolean}
 */
function isEmail (value) {
    const pattern = /^([A-Za-z0-9_\-\.])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,4})$/;
    return pattern.test(value);
}

function isPhone (value) {
    const pattern = /^1[0-9]{10}$/;
    return pattern.test(value);
}

module.exports = {
    isEmail,
    isPhone,
};
