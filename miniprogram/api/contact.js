import $api from './api';
import {
    POST,
    PUT,
    parllayRequest,
} from './parllay';

const PARLLAY_CONTACT_BELONG_VALUE = 7438;

function saveContact (data, bShowLoading = false) {
    const {
        firstName,
        lastName,
        company,
        title,
        phone,
        email,
        province,
        city,
        note,
    } = data;
    parllayRequest('/crm/contact', POST, {
        name: firstName + lastName,
    })
        .then((res) => {
            console.log('POST response: ', res);
            const { data } = res;
            if (typeof data === 'string') {
                return parllayRequest(`/crm/contact/${data}`, PUT, {
                    id: data,
                    phone,
                    email,
                    companyName: company,
                    position: title,
                    remark: note,
                    source: 4, // 来源：表单
                    field5: province + city, // 地址
                    belong: PARLLAY_CONTACT_BELONG_VALUE,
                });
            } else {
                const { errcode, message } = data;
                const errMsg = `Error when creating new contact to parllay. Error code = ${errcode}, message = ${message}`;
                throw new Error(errMsg);
            }
        })
        .then((res) => {
            console.log('PUT response: ', res);
        })
        .catch((error) => {
            console.error(error);
        });
    return $api.post('/v1/wechat/contact/save', data, bShowLoading);
}

module.exports = {
    saveContact,
};
