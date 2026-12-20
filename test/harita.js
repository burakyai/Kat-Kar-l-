// testlerin kullandığı birleşik harita
const K=require('../donem.js');module.exports=K.haritaBirlestir([require('../harita.json'),...K.SEHIR.slice(1).map(s=>require('../sehir/'+s.k+'.json'))]);
