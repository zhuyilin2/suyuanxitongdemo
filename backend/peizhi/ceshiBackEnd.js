const http = require('http');

const duankouLiebiao = [3001, 3002, 3003];

function qingqiuNodeinfo(duankou) {
  return new Promise((resolve) => {
    http.get(`http://127.0.0.1:${duankou}/nodeinfo`, (res) => {
      let neirong = '';
      res.on('data', (chunk) => { neirong += chunk; });
      res.on('end', () => resolve({ duankou, zhuangtai: res.statusCode, neirong }));
    }).on('error', (err) => resolve({ duankou, zhuangtai: 'error', neirong: err.message }));
  });
}

Promise.all(duankouLiebiao.map(qingqiuNodeinfo)).then((jieguo) => {
  console.log(JSON.stringify(jieguo, null, 2));
});
