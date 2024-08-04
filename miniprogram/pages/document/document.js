const { getDocumentList } = require('../../api/document');

const parseDocName = (docName) => {
  const nameList = docName.split('\n');
  return nameList.map((name) => {
    const result = name.match(/(@TM@)/);
    if (result) {
      const matchStr = result[0];
      const matchStrSize = matchStr.length;
      const { index } = result;
      return {
        content: {
          before: name.substring(0, index),
          superscript: matchStr.substring(1, matchStrSize - 1),
          after: name.substring(index + matchStr.length),
        },
        text: '',
        bUseSuperscript: true,
      };
    } else {
      return {
        content: {},
        text: name,
        bUseSuperscript: false,
      };
    }
  });
};

Page({

  /**
   * 页面的初始数据
   */
  data: {
    docGroupList: [],
    isDocGroupLoaded: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad (options) {
    getDocumentList()
      .then(res => {
        const docGroupList = res.map((docGroup) => {
          return {
            ...docGroup,
            docList: docGroup.docList.map((doc) => ({
              ...doc,
              nameList: parseDocName(doc.docName),
            }))
          };
        });
        this.setData({
          docGroupList,
          isDocGroupLoaded: true,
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
      title: '资料库',
    };
  },

  onTapDoc (e) {
    const { currentTarget = {} } = e;
    const { dataset = {} } = currentTarget;
    const { doc = {} } = dataset;
    const { file = {} } = doc;
    const { filePath } = file;
    if (filePath) {
      wx.showLoading({
        title: '加载中...',
        mask: true,
      }).then(() => {
        return new Promise((resolve, reject) => {
          wx.downloadFile({
            url: filePath,
            success (res) {
              if (res && res.statusCode === 200) {
                const { tempFilePath } = res;
                resolve(tempFilePath);
              } else {
                reject(res);
              }
            },
            fail (err) {
              reject(err);
            }
          });
        });
      }).then((tempFilePath) => {
        return wx.openDocument({
          filePath: tempFilePath,
          showMenu: true,
          fileType: 'pdf',
        });
      }).then(() => {
        wx.hideLoading();
      }).catch((err) => {
        console.error(err);
        wx.hideLoading();
        wx.showToast({
          title: '加载错误',
          icon: 'error',
          duration: 3000,
          mask: true,
        });
      });
    }
  },
});
