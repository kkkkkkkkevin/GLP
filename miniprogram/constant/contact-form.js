const {
    isEmail,
    isPhone,
} = require('../utils/validator');

let lastName, firstName, company, title, phone, email, province, city, note;

const FORM_LIST_DEFAULT = [
    {
        label: '姓',
        isRequired: true,
        name: 'firstName',
        type: 'text',
        placeholder: '',
        errorMessage: '请输入姓',
        validator: {
            validate (value) {
                return value !== '';
            }
        }
    },
    {
        label: '名',
        isRequired: true,
        name: 'lastName',
        type: 'text',
        placeholder: '',
        errorMessage: '请输入名',
        validator: {
            validate (value) {
                return value !== '';
            }
        }
    },
    {
        label: '公司',
        isRequired: true,
        name: 'company',
        type: 'text',
        placeholder: '',
        errorMessage: '请输入公司',
        validator: {
            validate (value) {
                return value !== '';
            }
        }
    },
    {
        label: '职位',
        isRequired: true,
        name: 'title',
        type: 'text',
        placeholder: '',
        errorMessage: '请输入职务',
        validator: {
            validate (value) {
                return value !== '';
            }
        }
    },
    {
        label: '手机',
        isRequired: true,
        name: 'phone',
        type: 'number',
        placeholder: '',
        errorMessage: '请输入手机',
        validator: {
            validate (value) {
                return value !== '' && isPhone(value);
            }
        }
    },
    {
        label: '邮箱',
        isRequired: true,
        name: 'email',
        type: 'text',
        placeholder: '',
        errorMessage: '请输入邮箱',
        validator: {
            validate (value) {
                return value !== '' && isEmail(value);
            }
        }
    },
];

/**
 * Contact page
 */
const FORM_LIST_FOR_CONTACT_PAGE = deepCopyDefaultList();

function deepCopyDefaultList () {
    return FORM_LIST_DEFAULT.map(item => {
        return { ...item };
    });
}

module.exports = {
    FORM_LIST_FOR_CONTACT_PAGE,
};
