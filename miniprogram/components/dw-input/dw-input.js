Component({
  behaviors: ['wx://form-field'],
  /**
   * 组件的属性列表
   */
  properties: {
    preParagraph: {
      type: String,
      value: '',
    },
    label: {
      type: String,
      value: '',
    },
    isRequired: {
      type: Boolean,
      value: false,
    },
    name: {
      type: String,
      value: '',
    },
    type: {
      type: String,
      value: 'text', // text, number, idcard, digit
    },
    placeholder: {
      type: String,
      value: '',
    },
    errorMessage: {
      type: String,
      value: '',
    },
    validator: {
      type: Object,
      value: {
        validator: function () { return true; },
      },
    },
    // style related
    containerStyle: {
      type: String,
      value: '',
    },
    contentStyle: {
      type: String,
      value: '',
    },
    labelStyle: {
      type: String,
      value: '',
    },
    inputStyle: {
      type: String,
      value: '',
    },
    isShowRequiredMark: {
      type: Boolean,
      value: true,
    },
    warningStyle: {
      type: String,
      value: '',
    },
  },

  /**
   * 组件的初始数据
   */
  data: {
    bShowError: false,
  },

  /**
   * 组件的方法列表
   */
  methods: {
    onBlurInput: function (e) {
      const { detail = {} } = e;
      const { value = '' } = detail;
      this.setData({ value });
      // validate
      const { isRequired, validator } = this.data;
      const bShowError = isRequired && !validator.validate(value);
      this.setShowError(bShowError);
    },

    setShowError: function (flag) {
      this.setData({
        bShowError: flag,
      });
    },

    resetValue: function () {
      this.setData({ value: '' });
    },
  },
});
