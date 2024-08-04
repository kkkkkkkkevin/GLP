const { FILE_BASE } = require('../../environment');

Page({
  data: {
    earthImage: FILE_BASE + '/manufacture_earth.png',
    earthScrollLeft: 320,
    earthScrollImage: '../../images/manufacture-standard/scroll.png',
    earthLegendImage: '../../images/manufacture-standard/earth_legend.svg',
    arrowDownImage: '../../images/manufacture-standard/arrow_down.png',
    firstLineImage1: FILE_BASE + '/first_line_1.png',
    firstLineImage2: FILE_BASE + '/first_line_2.png',
    galleryList: [
      FILE_BASE + '/first_line_3.png',
      FILE_BASE + '/first_line_4.png',
      FILE_BASE + '/first_line_5.png',
      FILE_BASE + '/first_line_3.png',
    ],
    galleryContentList: [
      {
        numberImage: '../../images/manufacture-standard/1.svg',
        title: '制造理念',
        descList: [
          '采用超现代分区概念，每个区域都经过精心设计以防止生物污染',
          '绿地与洁净建筑设计',
          '全方位的良好生产规范(GMP)环境',
          '具有材料气闸，以及最先进的直通清洗和硅化能力的制造区',
          '涂膜能力',
          '视觉检测能力',
        ],
      },
      {
        numberImage: '../../images/manufacture-standard/2.svg',
        title: '使行业受益',
        descList: [
          '得益于最先进的洁净室环境，采用FirstLine®标准生产的产品在可见和亚可见的内毒素、生物负载、微粒和缺陷等方面均降低至最低水平。我们最先进的设备和技术致力于消除任何可能产生的污染。',
        ],
      },
      {
        numberImage: '../../images/manufacture-standard/3.svg',
        title: '质量标准',
        descList: [
          'FirstLine®按照零缺陷理念运行。',
          '所有设施均秉承合理精炼的生产流程。',
          '独立监测各个数据，如微粒水平或空气温度。(GMP)环境',
          '获得ISO 15378标准认证，并经多种程序验证合格。',
        ],
      },
    ],
    galleryCurrIndex: 0,
    arrowRightImage: '../../images/manufacture-standard/arrow_right.png',
    productImage1: FILE_BASE + '/first_line_6.png',
    productImage2: FILE_BASE + '/first_line_7.png',
    sideImage: FILE_BASE + '/manufacture_side.png',
    standardImage: FILE_BASE + '/manufacture_standard.png',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad (options) {
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady () {
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage () {
    return {
      title: '德特威勒医药包装',
    };
  },

  onTapGalleryArrow (e) {
    const { galleryCurrIndex } = this.data;
    let newIndex = galleryCurrIndex + 1;
    if (newIndex === 3) {
      newIndex = 0;
    }
    this.setData({
      galleryCurrIndex: newIndex,
    });
  },
});
