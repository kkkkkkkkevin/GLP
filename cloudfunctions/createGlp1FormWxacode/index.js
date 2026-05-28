const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const DEFAULT_PAGE = 'pages/glp1-form/glp1-form';
const DEFAULT_SCENE = 'source=molecular_city';

exports.main = async (event = {}) => {
  const page = event.page || DEFAULT_PAGE;
  const scene = event.scene || DEFAULT_SCENE;
  const width = Number(event.width || 430);
  const envVersion = event.envVersion || 'release';

  try {
    const code = await cloud.openapi.wxacode.getUnlimited({
      page,
      scene,
      width,
      envVersion,
      checkPath: false,
    });

    const cloudPath = `glp1-form-wxacode/${envVersion}-${Date.now()}.png`;
    const upload = await cloud.uploadFile({
      cloudPath,
      fileContent: code.buffer,
    });

    const urls = await cloud.getTempFileURL({
      fileList: [upload.fileID],
    });

    return {
      success: true,
      page,
      scene,
      fileID: upload.fileID,
      tempFileURL: urls.fileList && urls.fileList[0] ? urls.fileList[0].tempFileURL : '',
    };
  } catch (err) {
    console.error('createGlp1FormWxacode failed:', err);
    return {
      success: false,
      error: err.message || 'Unknown wxacode error',
    };
  }
};
