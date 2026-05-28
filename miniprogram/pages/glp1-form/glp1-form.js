const PARLLAY_CONFIG = {
  endpoint: 'https://m.parllay.cn/form/saveUser',
  formId: 'zXQXOVhF',
  platId: 'b9d8e2f4488a8cdc',
  createBy: 6560,
  businessId: 4866,
  belong: '',
  timeout: 20000
};

const EMAIL_FUNCTION_NAME = 'sendGlp1Checklist';
const HOME_PAGE = '/pages/manufacture-standard/manufacture-standard';
const LOG_PREFIX = '[GLP1 Form]';

const DEFAULT_FIELD_VALUES = {
  country: 'option1',
  business: 'option1'
};

const INDUSTRY_OPTIONS = [
  { value: 'option1', label: '制药企业 (Pharmaceuticals)' },
  { value: 'option2', label: '生物技术 (Biotechnology)' },
  { value: 'option3', label: 'CMO (Contract Manufacturing Organization)' },
  { value: 'option4', label: 'CRO (Contract Research Organization)' },
  { value: 'option5', label: '医疗器械 (Medical Devices)' },
  { value: 'option6', label: '注射剂包装 (Parenteral Packaging)' },
  { value: 'option7', label: '医药设备 (Machine Manufacturer)' },
  { value: 'option8', label: '实验室 (Laboratory)' },
  { value: 'option9', label: '诊断 (Diagnostics)' },
  { value: 'option10', label: '政府关系 (Government Relations)' },
  { value: 'option11', label: '学术 (Academic)' },
  { value: 'option12', label: '咨询 (Consultant)' },
  { value: 'option13', label: '医院或医疗机构 (Hospital & Health Care)' },
  { value: 'option14', label: '医美 (Medical Aesthetics)' },
  { value: 'option15', label: '批发/分销 (Wholesale/Distribution)' },
  { value: 'option16', label: '其他 (Other)' }
];

const INDUSTRIES = INDUSTRY_OPTIONS.map((opt) => opt.label);

Page({
  data: {
    industries: INDUSTRIES,
    industryIndex: -1,
    submitting: false,
    canSubmit: false,
    emailEnabled: true,
    form: {
      name: '',
      company: '',
      title: '',
      industry: '',
      email: '',
      phone: ''
    },
    errors: {}
  },

  onLoad(options = {}) {
    const emailEnabled = options.skipEmail !== '1';
    this.setData({ emailEnabled });
    console.log(`${LOG_PREFIX} page loaded`, { emailEnabled, options });

    if (wx.hideShareMenu) {
      wx.hideShareMenu({
        menus: ['shareAppMessage', 'shareTimeline']
      });
    }
  },

  onInput(e) {
    const key = e.currentTarget.dataset.key;
    if (!key) {
      return;
    }

    const value = (e.detail.value || '').trim();
    const form = { ...this.data.form, [key]: value };
    const errors = { ...this.data.errors };
    const error = this.getFieldError(key, value);

    if (error) {
      errors[key] = error;
    } else {
      delete errors[key];
    }

    this.setData({ form, errors }, () => {
      this.refreshCanSubmit();
    });
  },

  onBlur(e) {
    const key = e.currentTarget.dataset.key;
    if (!key) {
      return;
    }
    this.validateField(key);
  },

  onIndustryChange(e) {
    const idx = Number(e.detail.value);
    const industry = INDUSTRIES[idx] || '';
    const form = { ...this.data.form, industry };
    const errors = { ...this.data.errors };
    const error = this.getFieldError('industry', industry);

    if (error) {
      errors.industry = error;
    } else {
      delete errors.industry;
    }

    this.setData({ industryIndex: idx, form, errors }, () => {
      this.refreshCanSubmit();
    });
  },

  getFieldError(key, value) {
    const val = (value || '').trim();

    if (key === 'name') {
      if (!val) {
        return '姓名为必填项';
      }
      if (val.length < 2 || val.length > 20) {
        return '姓名需为2-20个字符';
      }
      return '';
    }

    if (key === 'company') {
      if (!val) {
        return '公司为必填项';
      }
      if (val.length < 2 || val.length > 50) {
        return '公司需为2-50个字符';
      }
      return '';
    }

    if (key === 'title') {
      if (!val) {
        return '职位为必填项';
      }
      if (val.length < 2 || val.length > 30) {
        return '职位需为2-30个字符';
      }
      return '';
    }

    if (key === 'industry') {
      if (!val) {
        return '请选择行业';
      }
      return '';
    }

    if (key === 'email') {
      if (!val) {
        return '邮箱为必填项';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        return '邮箱格式不正确';
      }
      return '';
    }

    if (key === 'phone') {
      if (!val) {
        return '';
      }
      if (!/^\d{11}$/.test(val)) {
        return '手机号需为11位数字';
      }
      return '';
    }

    return '';
  },

  validateField(key) {
    const errors = { ...this.data.errors };
    const error = this.getFieldError(key, this.data.form[key]);

    if (error) {
      errors[key] = error;
    } else {
      delete errors[key];
    }

    this.setData({ errors }, () => {
      this.refreshCanSubmit();
    });
    return !error;
  },

  validateAll() {
    const errors = {};
    const keys = ['name', 'company', 'title', 'industry', 'email', 'phone'];

    keys.forEach((key) => {
      const error = this.getFieldError(key, this.data.form[key]);
      if (error) {
        errors[key] = error;
      }
    });

    this.setData({ errors }, () => {
      this.refreshCanSubmit();
    });

    return Object.keys(errors).length === 0;
  },

  refreshCanSubmit() {
    const keys = ['name', 'company', 'title', 'industry', 'email', 'phone'];
    const hasError = keys.some((key) => Boolean(this.getFieldError(key, this.data.form[key])));
    this.setData({ canSubmit: !hasError });
  },

  splitName(fullName) {
    const name = (fullName || '').trim();
    if (!name) {
      return { lastName: '', firstName: '' };
    }

    const parts = name.split(/\s+/).filter(Boolean);
    const hasCjk = /[\u4e00-\u9fa5]/.test(name);

    if (parts.length > 1) {
      if (hasCjk) {
        return {
          lastName: parts[0],
          firstName: parts.slice(1).join('')
        };
      }

      return {
        lastName: parts[parts.length - 1],
        firstName: parts.slice(0, -1).join(' ')
      };
    }

    if (hasCjk && name.length > 1) {
      const compoundSurnames = ['欧阳', '司马', '上官', '诸葛', '东方', '皇甫', '尉迟', '公孙', '慕容', '司徒', '令狐', '夏侯'];
      const compoundSurname = compoundSurnames.find((surname) => name.indexOf(surname) === 0);
      const lastName = compoundSurname || name.slice(0, 1);
      return {
        lastName,
        firstName: name.slice(lastName.length)
      };
    }

    return { lastName: '', firstName: name };
  },

  buildPayload() {
    const f = this.data.form;
    const nameParts = this.splitName(f.name);
    const industryOption = INDUSTRY_OPTIONS.find((opt) => opt.label === f.industry);
    const industryValue = industryOption ? industryOption.value : '';

    const formData = {
      lastName: nameParts.lastName,
      name: nameParts.firstName,
      phone: f.phone,
      field1: f.company,
      field2: f.title,
      email: f.email,
      field5: industryValue,
      field4: DEFAULT_FIELD_VALUES.country,
      field3: DEFAULT_FIELD_VALUES.business
    };

    return {
      platId: PARLLAY_CONFIG.platId,
      formId: PARLLAY_CONFIG.formId,
      createBy: PARLLAY_CONFIG.createBy,
      businessId: PARLLAY_CONFIG.businessId,
      formData,
      contactData: {
        name: f.name,
        email: f.email,
        phone: f.phone,
        belong: PARLLAY_CONFIG.belong
      },
      opportunityData: {},
      moduleData: {}
    };
  },

  getRequestFailMessage(err) {
    const errMsg = err && err.errMsg ? err.errMsg : '';

    if (errMsg.indexOf('timeout') !== -1) {
      return '提交超时，请检查网络后重试。若多次出现，请确认 iParllay 接口服务是否可用。';
    }

    if (errMsg.indexOf('url not in domain list') !== -1 || errMsg.indexOf('domain list') !== -1) {
      return '请求域名未配置，请在小程序后台添加 https://m.parllay.cn 为 request 合法域名。';
    }

    return '请求失败，请检查网络或业务域名配置。';
  },

  buildEmailPayload(submitPayload) {
    const f = this.data.form;

    return {
      event: 'datwyler_glp1_form_submitted',
      formId: PARLLAY_CONFIG.formId,
      submittedAt: new Date().toISOString(),
      user: {
        name: f.name,
        company: f.company,
        title: f.title,
        industry: f.industry,
        email: f.email,
        phone: f.phone
      },
      formData: { ...submitPayload.formData },
      contactData: { ...submitPayload.contactData }
    };
  },

  submitToParllay(payload) {
    console.log(`${LOG_PREFIX} submit iParllay start`);

    return new Promise((resolve, reject) => {
      wx.request({
        url: PARLLAY_CONFIG.endpoint,
        method: 'POST',
        timeout: PARLLAY_CONFIG.timeout,
        data: payload,
        header: {
          'content-type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        success: (res) => {
          console.log(`${LOG_PREFIX} submit iParllay response`, res.statusCode, res.data);
          const data = res.data || {};
          if (data.success) {
            resolve(data);
            return;
          }

          reject({
            type: 'parllay',
            message: data.message || data.error || '提交失败，请稍后重试'
          });
        },
        fail: (err) => {
          console.warn(`${LOG_PREFIX} submit iParllay failed`, err);
          reject({
            type: 'network',
            message: this.getRequestFailMessage(err)
          });
        }
      });
    });
  },

  sendChecklistEmail(submitPayload) {
    return wx.cloud.callFunction({
      name: EMAIL_FUNCTION_NAME,
      data: this.buildEmailPayload(submitPayload)
    }).then((res) => {
      const result = res.result || {};
      if (!result.success) {
        const error = new Error(result.error || '邮件发送失败');
        error.emailTimeout = Boolean(result.timeout);
        throw error;
      }
      return result;
    });
  },

  returnHome() {
    wx.switchTab({
      url: HOME_PAGE,
      fail: () => {
        wx.reLaunch({
          url: HOME_PAGE
        });
      }
    });
  },

  showResultAndReturnHome(title, content) {
    wx.showModal({
      title,
      content,
      showCancel: false,
      complete: () => {
        this.returnHome();
      }
    });
  },

  triggerChecklistEmail(submitPayload) {
    if (!this.data.emailEnabled) {
      console.log(`${LOG_PREFIX} email skipped by debug query`);
      return;
    }

    console.log(`${LOG_PREFIX} trigger email function start`);
    this.sendChecklistEmail(submitPayload).catch((err) => {
      console.warn(`${LOG_PREFIX} email function failed`, err);
    });
  },

  submit() {
    if (this.data.submitting) {
      return;
    }

    if (!this.validateAll()) {
      wx.showToast({ title: '请先修正表单项', icon: 'none' });
      return;
    }

    const payload = this.buildPayload();
    console.log(`${LOG_PREFIX} submit payload`, payload);
    this.setData({ submitting: true });

    this.submitToParllay(payload)
      .then(() => {
        this.triggerChecklistEmail(payload);
        this.showResultAndReturnHome('提交成功', '信息已提交，PDF 手册将发送至您填写的邮箱，请注意查收。');
      })
      .catch((err) => {
        wx.showModal({
          title: err.type === 'network' ? '网络异常' : '提交失败',
          content: err.message || '提交失败，请稍后重试',
          showCancel: false
        });
      })
      .finally(() => {
        this.setData({ submitting: false });
      });
  }
});
