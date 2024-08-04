Component({
  externalClasses: ['text-class'],
  /**
   * 组件的属性列表
   */
  properties: {
    content: {
      type: Object,
      value: {
        before: '',
        superscript: '',
        after: '',
      },
    },
    text: {
      type: String,
      value: '',
    },
    bUseSuperscript: {
      type: Boolean,
      value: false,
    },
  },

  /**
   * 组件的初始数据
   */
  data: {

  },

  /**
   * 组件的方法列表
   */
  methods: {

  },
});
