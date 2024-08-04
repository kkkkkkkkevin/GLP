const { BASE_URL } = require('../environment');

const GET = 'GET';
const POST = 'POST';

const HEADER = {
    'content-type': 'application/json',
};

function request (url, method, data, bShowLoading = false) {
    return new Promise((resolve, reject) => {
        if (bShowLoading) {
            wx.showLoading({
                title: '加载中',
            });
        }
        wx.request({
            url: getURL(url),
            method,
            header: HEADER,
            data,
            success (res) {
                const { statusCode, data } = res;
                if (statusCode !== 200) {
                    handleError(data);
                    reject(data);
                } else {
                    resolve(res.data);
                }
            },
            fail (error) {
                handleError(error);
                reject(error);
            },
            complete () {
                if (bShowLoading) {
                    wx.hideLoading();
                }
            },
        });
    });
}

function get (url, bShowLoading = false) {
    return request(url, GET, null, bShowLoading);
}

function post (url, data, bShowLoading = false) {
    return request(url, POST, data, bShowLoading);
}

function getURL (url) {
    return BASE_URL + url;
}

function handleError (error) {
    //TODO: log error
}

module.exports = {
    get,
    post,
};
