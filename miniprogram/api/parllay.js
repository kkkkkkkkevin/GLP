const { PARLLAY_URL } = require('../environment');

const PARLLAY_ACCESS_TOKEN = 'hwEBwAwKDXNmOK-KCkZSne3tgwEWAOzJ6rkbImOsQKUMtJ2MQvcnK2pM7KaHMHH9KZKDDqmujtKGJmrHHrNEEMfG3_XgYWiv2PohttMlqddj4PyCL126pCpdHR2RuFF9gkK-H7kqDxAWhxMMwWvGy1zBSpF5fqLUr9wqh6s5kC3';

const POST = 'POST';
const PUT = 'PUT';
const HEADER = {
    'content-type': 'application/json; charset=utf-8',
};

function parllayRequest (url, method, data) {
    const parllayUrl = getParllayUrl(url);
    return new Promise((resolve, reject) => {
        wx.request({
            url: parllayUrl,
            method,
            header: HEADER,
            data,
            success (res) {
                resolve(res);
            },
            fail (error) {
                reject(error);
            },
        });
    });
}

function getParllayUrl (api) {
    return PARLLAY_URL + `${api}?access_token=${PARLLAY_ACCESS_TOKEN}`;
}

module.exports = {
    POST,
    PUT,
    parllayRequest,
};
