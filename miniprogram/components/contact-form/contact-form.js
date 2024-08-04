const { saveContact } = require('../../api/contact');
const { FORM_LIST_FOR_CONTACT_PAGE } = require('../../constant/contact-form');
const { provinceList, cityMap } = require('../../constant/region');

Component({
  /**
   * Component properties
   */
  properties: {
    itemList: {
      type: Array,
      value: FORM_LIST_FOR_CONTACT_PAGE,
    },
    showToastOnSubmit: {
      type: Boolean,
      value: true,
    },
    page: {
      type: String,
      value: 'contact',
    },
    event: {
      type: String,
      value: 'default',
    },
  },

  /**
   * Component initial data
   */
  data: {
    regionArray: [[], []],
    regionIndex: [0, 0],
    regionText: '',
    _regionIndexOld: [0, 0],
    note: '',
    bAcceptPrivacy: false,
    bIsSubmitting: false,
    error_form: false,
    error_form_text: '',
  },

  /**
   * Component methods
   */
  methods: {
    onRegionCancel: function () {
      const { _regionIndexOld } = this.data;
      const [provinceIndex] = _regionIndexOld;
      const { id } = provinceList[provinceIndex];
      const cityList = cityMap[id];
      this.setData({
        regionArray: [provinceList, cityList],
        regionIndex: _regionIndexOld,
      });
    },

    onRegionChange: function (e) {
      const { detail } = e;
      const regionIndex = detail.value;
      const { regionArray } = this.data;
      const [provinceList, cityList] = regionArray;
      const [provinceIndex, cityIndex] = regionIndex;
      const provinceName = provinceList[provinceIndex].name || '';
      const cityName = cityList[cityIndex].name || '';
      this.setData({
        regionText: `${provinceName}-${cityName}`,
        _regionIndexOld: regionIndex,
      });
    },

    onRegionColumnChange: function (e) {
      const { detail } = e;
      const { column, value } = detail;
      const { regionArray, regionIndex } = this.data;
      switch (column) {
        case 0: {
          const province = provinceList[value];
          // update province
          regionIndex[0] = value;
          regionIndex[1] = 0;

          // update cities
          regionArray[1] = cityMap[province.id];
          break;
        }
        case 1: {
          regionIndex[1] = value;
          break;
        }
        default:
          return;
      }
      this.setData({
        regionArray,
        regionIndex,
      });
    },

    onNoteInput: function (e) {
      const { detail } = e;
      const { value } = detail;
      this.setData({
        note: value,
      });
    },

    onTapCheckbox: function () {
      this.setData({
        bAcceptPrivacy: !this.data.bAcceptPrivacy,
      });
    },

    onTapStatement: function () {
      const url = '/pages/privacy-statement/privacy-statement';
      wx.navigateTo({
        url,
      });
    },

    onFormSubmit: function (e) {
      if (this.data.bIsSubmitting) {
        return false;
      }
      // get user inputs
      const { detail = {} } = e;
      const { value = {} } = detail;
      // validate the inputs
      const { itemList, regionArray, regionIndex, note, page, event } = this.data;
      for (let index = 0; index < itemList.length; index++) {
        const { isRequired, name, validator } = itemList[index];
        const input = value[name] || '';
        if (isRequired && !validator.validate(input)) {
          const comp = this.selectComponent(`#dw-input-comp-${index}`);
          comp.setShowError(true);
          return false;
        }
      }
      // get province and city
      let province = '', city = '';
      try {
        const [provinceIndex, cityIndex] = regionIndex;
        province = provinceList[provinceIndex].name;
        const cityList = regionArray[1];
        city = cityList[cityIndex].name;
      } catch (e) {
        console.log('Error when getting regions');
        console.log('City list: ', regionArray[1]);
        console.log('Region index: ', regionIndex);
      }
      // send request
      const that = this;
      this.data.bIsSubmitting = true;
      saveContact({
        ...value,
        province,
        city,
        note,
        page,
        event,
      })
        .then(() => {
          const { showToastOnSubmit } = that.data;
          if (showToastOnSubmit) {
            wx.showToast({
              title: '提交成功',
              success: function () {
                that._resetForm();
              },
            });
          } else {
            that._resetForm();
          }
          this.data.bIsSubmitting = false;
          this.triggerEvent('formSubmit');
        })
        .catch(err => {
          const { errors } = err;
          this.setData({
            error_form: true,
            error_form_text: JSON.stringify(errors),
          });
          this.data.bIsSubmitting = false;
        });
    },

    _resetForm: function () {
      const { id } = provinceList[0];
      const cityList = cityMap[id];
      this.setData({
        regionArray: [provinceList, cityList],
        regionIndex: [0, 0],
        regionText: '',
        _regionIndexOld: [0, 0],
        note: '',
        error_form: false,
        error_form_text: '',
      });
      const { itemList } = this.data;
      for (let index = 0; index < itemList.length; index++) {
        const comp = this.selectComponent(`#dw-input-comp-${index}`);
        comp.resetValue();
      }
    },
  },

  options: {
    pureDataPattern: /^_/,
  },

  lifetimes: {
    attached: function () {
      const { id } = provinceList[0];
      const cityList = cityMap[id];
      this.setData({
        regionArray: [provinceList, cityList],
      });
    },
  }
});
