const { getLecture } = require('../../../api/document');
const { FILE_BASE } = require('../../../environment');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    lecture: {},
    bIsLectureLoaded: false,
    bShowVideoMask: true,
    videoMaskSrc: FILE_BASE + '/player.jpg',
    videoContext: null,
    videoTime: 0,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad (options) {
    const { id } = options;
    getLecture(id)
      .then(res => {
        const { wbLectureId } = res;
        const time = wx.getStorageSync(`lecture${wbLectureId}`);
        this.setData({
          lecture: res,
          bIsLectureLoaded: true,
          videoTime: time || 0,
        });
      });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady () {
    this.data.videoContext = wx.createVideoContext('lectureVideo');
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
    this._storeVideoTime();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload () {
    this._storeVideoTime();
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

  },

  onMetadataLoaded (e) {
    const { detail } = e;
    const { duration } = detail;
    const { bShowVideoMask, videoContext, videoTime } = this.data;
    if (!bShowVideoMask) {
      return;
    }
    // hide video mask
    this.setData({
      bShowVideoMask: false,
    });
    // restore progress from last time
    if (videoContext && videoTime < duration) {
      videoContext.seek(videoTime);
    }
  },

  onTimeUpdate (e) {
    const { detail } = e;
    const { currentTime } = detail;
    this.data.videoTime = Math.floor(currentTime);
  },

  _storeVideoTime () {
    const { lecture, videoTime } = this.data;
    const { wbLectureId } = lecture;
    wx.setStorage({
      key: `lecture${wbLectureId}`,
      data: videoTime,
    });
  },
});
