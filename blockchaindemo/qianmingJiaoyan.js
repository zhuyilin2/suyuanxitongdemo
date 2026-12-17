const { syQianmingShijian, syYanzhengShijianQianming } = require('../backend/gongju/qianmingGongju.js');

// 演示：生成一条签名事件并立即验签
const shijian = syQianmingShijian('gongyingshang', {
  shijianBianhao: 'CS-2026-0001',
  suyuanMa: 'FTP-2026-0001',
  shangpinMingcheng: '澳洲进口成人奶粉',
  huanjie: 'chuchang_beian',
  caozuoJuese: 'gongyingshang',
  didian: '墨尔本工厂',
  shijianchuo: Date.now()
});

console.log(JSON.stringify(syYanzhengShijianQianming(shijian), null, 2));
