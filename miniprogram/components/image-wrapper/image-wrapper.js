Component({
  /**
   * Component properties
   */
  properties: {
    src: {
      type: String,
      value: true,
    },
    mode: {
      type: String,
      value: 'aspectFill',
    },
    width: {
      type: Number,
      value: 640,
    },
    height: {
      type: Number,
      value: 480,
    },
    url: {
      type: String,
      value: '',
    },
  },

  /**
   * Component initial data
   */
  data: {

  },

  /**
   * Component methods
   */
  methods: {
    onTapImage: function () {
      const { url } = this.data;
      if (!url) {
        return false;
      }
      wx.previewImage({
        urls: [url],
      });
      return true;
    },
  },
});
