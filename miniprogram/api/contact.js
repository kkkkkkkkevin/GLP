import $api from './api';

function saveContact (data, bShowLoading = false) {
    return $api.post('/v1/wechat/contact/save', data, bShowLoading);
}

module.exports = {
    saveContact,
};
