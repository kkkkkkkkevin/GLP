import $api from './api';
import {
    POST,
    PUT,
    parllayRequest,
} from './parllay';

const PARLLAY_CONTACT_BELONG_VALUE = 7438;

function saveContact (data, bShowLoading = false) {
    let id;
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
        name: lastName,
    })
        .then((res) => {
            console.log('POST response: ', res);
            id = res.data;
            if (typeof id !== 'string') {
                const { errcode, message } = res.data;
                const errMsg = `Error when creating new contact to parllay. Error code = ${errcode}, message = ${message}`;
                throw new Error(errMsg);
            }
            return parllayRequest(`/crm/contact/${id}`, PUT, {
                id,
                lastName: firstName, // 姓
                phone,
                email,
                companyName: company,
                position: title,
                remark: note,
                source: 4, // 来源：表单
                field5: province + city, // 地址
                field2: 'option1', // 业务类型：医药包装
                field3: 'option1', // 预设国家：中国
                lifecycle: 3, // 生命周期：销售线索
                belong: PARLLAY_CONTACT_BELONG_VALUE,
            });
        })
        .then(() => {
            return Promise.all([
                parllayRequest(`/crm/contact/${id}`, PUT, {
                    emailGroup: [email],
                }),
                parllayRequest(`/crm/contact/${id}`, PUT, {
                    phoneGroup: [phone],
                    phones: [
                        {
                            "number": phone,
                            "area": "+86",
                            "countryCode": "CN",
                            "verify": false
                        }
                    ]
                }),
            ]);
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
