import $api from './api';

function getDocumentList () {
    return $api.get('/v1/documents/doc/all');
}

function getLectureList () {
    return $api.get('/v1/documents/lecture/all');
}

function getLecture (id) {
    return $api.get(`/v1/documents/lecture/${id}`);
}

module.exports = {
    getDocumentList,
    getLectureList,
    getLecture,
};
