// testlerin kullandığı birleşik harita
const K=require('../gorev.js');module.exports=K.haritaBirlestir([require('../harita.json'),...K.SEHIR.slice(1).map(s=>require('../sehir/'+s.k+'.json'))]);
