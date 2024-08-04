const { getLectureList } = require('../../../api/document');
const { FILE_BASE } = require('../../../environment');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    bannerSrc: FILE_BASE + '/lecture-header-01.jpg',
    lectureList: [],
    isLectureLoaded: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad (options) {
    getLectureList()
      .then(res => {
        this.setData({
          lectureList: res,
          isLectureLoaded: true,
        });
      })
      .catch(err => {
        console.error(err);
      });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage () {
    return {
      title: 'P.E.R.F.E.C.T. 全球网络研讨会',
    };
  },

  onTapItem (e) {
    const { currentTarget } = e;
    const { dataset } = currentTarget;
    const { item } = dataset;
    const { wbLectureId, isReady } = item;
    if (isReady) {
      wx.navigateTo({
        url: `/pages/campaign/campaign-detail/campaign-detail?id=${wbLectureId}`,
      });
    }
  }
});
