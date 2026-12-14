/**
 * City codes as a person reads them.
 *
 * `GET /providers` returns the taxonomy code (`BEIJING`), which is what the
 * server filters on; a screen shows the Chinese name. The list covers all
 * prefecture-level cities / autonomous prefectures / prefectures / leagues,
 * the four municipalities, and HK / Macau / Taiwan entries. Codes are pinyin
 * (with a province suffix only on a collision), stable, and fit the server's
 * `^[A-Z0-9_-]+$` city-code rule. The five seeded codes stay as they were so
 * existing profiles and filters keep working.
 *
 * Data source: modood/Administrative-divisions-of-China (public administrative
 * divisions), generated locally; no runtime dependency.
 */
export interface CityOption {
  code: string;
  name: string;
  /** Full pinyin, lower case: lets the combobox search by "chengdu". */
  pinyin: string;
  /** Province short label, used only to disambiguate in the dropdown. */
  province: string;
}

export const CITY_OPTIONS: readonly CityOption[] = [
  { code: '', name: '不限城市', pinyin: '', province: '' },
  { code: 'BEIJING', name: '北京', pinyin: 'beijing', province: '' },
  { code: 'SHANGHAI', name: '上海', pinyin: 'shanghai', province: '' },
  { code: 'GUANGZHOU', name: '广州', pinyin: 'guangzhou', province: '' },
  { code: 'SHENZHEN', name: '深圳', pinyin: 'shenzhen', province: '' },
  { code: 'HANGZHOU', name: '杭州', pinyin: 'hangzhou', province: '' },
  {
    code: 'ABAZANGZUQIANGZUZIZHIZHOU',
    name: '阿坝藏族羌族自治州',
    pinyin: 'abazangzuqiangzuzizhizhou',
    province: '四川',
  },
  { code: 'AKESUDIQU', name: '阿克苏地区', pinyin: 'akesudiqu', province: '新疆' },
  { code: 'ALASHANMENG', name: '阿拉善盟', pinyin: 'alashanmeng', province: '内蒙古' },
  { code: 'ALETAIDIQU', name: '阿勒泰地区', pinyin: 'aletaidiqu', province: '新疆' },
  { code: 'ALIDIQU', name: '阿里地区', pinyin: 'alidiqu', province: '西藏' },
  { code: 'ANKANG', name: '安康', pinyin: 'ankang', province: '陕西' },
  { code: 'ANQING', name: '安庆', pinyin: 'anqing', province: '安徽' },
  { code: 'ANSHAN', name: '鞍山', pinyin: 'anshan', province: '辽宁' },
  { code: 'ANSHUN', name: '安顺', pinyin: 'anshun', province: '贵州' },
  { code: 'ANYANG', name: '安阳', pinyin: 'anyang', province: '河南' },
  { code: 'MACAO', name: '澳门', pinyin: 'aomen', province: '' },
  { code: 'BAICHENG', name: '白城', pinyin: 'baicheng', province: '吉林' },
  { code: 'BAISE', name: '百色', pinyin: 'baise', province: '广西' },
  { code: 'BAISHAN', name: '白山', pinyin: 'baishan', province: '吉林' },
  { code: 'BAIYIN', name: '白银', pinyin: 'baiyin', province: '甘肃' },
  { code: 'BAODING', name: '保定', pinyin: 'baoding', province: '河北' },
  { code: 'BAOJI', name: '宝鸡', pinyin: 'baoji', province: '陕西' },
  { code: 'BAOSHAN', name: '保山', pinyin: 'baoshan', province: '云南' },
  { code: 'BAOTOU', name: '包头', pinyin: 'baotou', province: '内蒙古' },
  { code: 'BAYANNAOER', name: '巴彦淖尔', pinyin: 'bayannaoer', province: '内蒙古' },
  {
    code: 'BAYINGUOLENGMENGGUZIZHIZHOU',
    name: '巴音郭楞蒙古自治州',
    pinyin: 'bayinguolengmengguzizhizhou',
    province: '新疆',
  },
  { code: 'BAZHONG', name: '巴中', pinyin: 'bazhong', province: '四川' },
  { code: 'BEIHAI', name: '北海', pinyin: 'beihai', province: '广西' },
  { code: 'BENGBU', name: '蚌埠', pinyin: 'bengbu', province: '安徽' },
  { code: 'BENXI', name: '本溪', pinyin: 'benxi', province: '辽宁' },
  { code: 'BIJIE', name: '毕节', pinyin: 'bijie', province: '贵州' },
  { code: 'BINZHOU', name: '滨州', pinyin: 'binzhou', province: '山东' },
  {
    code: 'BOERTALAMENGGUZIZHIZHOU',
    name: '博尔塔拉蒙古自治州',
    pinyin: 'boertalamengguzizhizhou',
    province: '新疆',
  },
  { code: 'BOZHOU', name: '亳州', pinyin: 'bozhou', province: '安徽' },
  { code: 'CANGZHOU', name: '沧州', pinyin: 'cangzhou', province: '河北' },
  { code: 'CHANGCHUN', name: '长春', pinyin: 'changchun', province: '吉林' },
  { code: 'CHANGDE', name: '常德', pinyin: 'changde', province: '湖南' },
  { code: 'CHANGDOU', name: '昌都', pinyin: 'changdou', province: '西藏' },
  {
    code: 'CHANGJIHUIZUZIZHIZHOU',
    name: '昌吉回族自治州',
    pinyin: 'changjihuizuzizhizhou',
    province: '新疆',
  },
  { code: 'CHANGSHA', name: '长沙', pinyin: 'changsha', province: '湖南' },
  { code: 'CHANGZHI', name: '长治', pinyin: 'changzhi', province: '山西' },
  { code: 'CHANGZHOU', name: '常州', pinyin: 'changzhou', province: '江苏' },
  { code: 'CHAOYANG', name: '朝阳', pinyin: 'chaoyang', province: '辽宁' },
  { code: 'CHAOZHOU', name: '潮州', pinyin: 'chaozhou', province: '广东' },
  { code: 'CHENGDE', name: '承德', pinyin: 'chengde', province: '河北' },
  { code: 'CHENGDU', name: '成都', pinyin: 'chengdu', province: '四川' },
  { code: 'CHENZHOU', name: '郴州', pinyin: 'chenzhou', province: '湖南' },
  { code: 'CHIFENG', name: '赤峰', pinyin: 'chifeng', province: '内蒙古' },
  { code: 'CHIZHOU', name: '池州', pinyin: 'chizhou', province: '安徽' },
  { code: 'CHONGQING', name: '重庆', pinyin: 'chongqing', province: '' },
  { code: 'CHONGZUO', name: '崇左', pinyin: 'chongzuo', province: '广西' },
  {
    code: 'CHUXIONGYIZUZIZHIZHOU',
    name: '楚雄彝族自治州',
    pinyin: 'chuxiongyizuzizhizhou',
    province: '云南',
  },
  { code: 'CHUZHOU', name: '滁州', pinyin: 'chuzhou', province: '安徽' },
  { code: 'DALIAN', name: '大连', pinyin: 'dalian', province: '辽宁' },
  {
    code: 'DALIBAIZUZIZHIZHOU',
    name: '大理白族自治州',
    pinyin: 'dalibaizuzizhizhou',
    province: '云南',
  },
  { code: 'DANDONG', name: '丹东', pinyin: 'dandong', province: '辽宁' },
  { code: 'DANZHOU', name: '儋州', pinyin: 'danzhou', province: '海南' },
  { code: 'DAQING', name: '大庆', pinyin: 'daqing', province: '黑龙江' },
  { code: 'DATONG', name: '大同', pinyin: 'datong', province: '山西' },
  {
    code: 'DAXINGANLINGDIQU',
    name: '大兴安岭地区',
    pinyin: 'daxinganlingdiqu',
    province: '黑龙江',
  },
  { code: 'DAZHOU', name: '达州', pinyin: 'dazhou', province: '四川' },
  {
    code: 'DEHONGDAIZUJINGPOZUZIZHIZHOU',
    name: '德宏傣族景颇族自治州',
    pinyin: 'dehongdaizujingpozuzizhizhou',
    province: '云南',
  },
  { code: 'DEYANG', name: '德阳', pinyin: 'deyang', province: '四川' },
  { code: 'DEZHOU', name: '德州', pinyin: 'dezhou', province: '山东' },
  { code: 'DINGXI', name: '定西', pinyin: 'dingxi', province: '甘肃' },
  {
    code: 'DIQINGZANGZUZIZHIZHOU',
    name: '迪庆藏族自治州',
    pinyin: 'diqingzangzuzizhizhou',
    province: '云南',
  },
  { code: 'DONGGUAN', name: '东莞', pinyin: 'dongguan', province: '广东' },
  { code: 'DONGYING', name: '东营', pinyin: 'dongying', province: '山东' },
  { code: 'EERDUOSI', name: '鄂尔多斯', pinyin: 'eerduosi', province: '内蒙古' },
  {
    code: 'ENSHITUJIAZUMIAOZUZIZHIZHOU',
    name: '恩施土家族苗族自治州',
    pinyin: 'enshitujiazumiaozuzizhizhou',
    province: '湖北',
  },
  { code: 'EZHOU', name: '鄂州', pinyin: 'ezhou', province: '湖北' },
  { code: 'FANGCHENGGANG', name: '防城港', pinyin: 'fangchenggang', province: '广西' },
  { code: 'FOSHAN', name: '佛山', pinyin: 'foshan', province: '广东' },
  { code: 'FUSHUN', name: '抚顺', pinyin: 'fushun', province: '辽宁' },
  { code: 'FUXIN', name: '阜新', pinyin: 'fuxin', province: '辽宁' },
  { code: 'FUYANG', name: '阜阳', pinyin: 'fuyang', province: '安徽' },
  { code: 'FUZHOU', name: '福州', pinyin: 'fuzhou', province: '福建' },
  { code: 'FUZHOU_JXS', name: '抚州', pinyin: 'fuzhou', province: '江西' },
  {
    code: 'GANNANZANGZUZIZHIZHOU',
    name: '甘南藏族自治州',
    pinyin: 'gannanzangzuzizhizhou',
    province: '甘肃',
  },
  { code: 'GANZHOU', name: '赣州', pinyin: 'ganzhou', province: '江西' },
  {
    code: 'GANZIZANGZUZIZHIZHOU',
    name: '甘孜藏族自治州',
    pinyin: 'ganzizangzuzizhizhou',
    province: '四川',
  },
  { code: 'GAOXIONG', name: '高雄', pinyin: 'gaoxiong', province: '台湾' },
  { code: 'GUANGAN', name: '广安', pinyin: 'guangan', province: '四川' },
  { code: 'GUANGYUAN', name: '广元', pinyin: 'guangyuan', province: '四川' },
  { code: 'GUIGANG', name: '贵港', pinyin: 'guigang', province: '广西' },
  { code: 'GUILIN', name: '桂林', pinyin: 'guilin', province: '广西' },
  { code: 'GUIYANG', name: '贵阳', pinyin: 'guiyang', province: '贵州' },
  {
    code: 'GUOLUOZANGZUZIZHIZHOU',
    name: '果洛藏族自治州',
    pinyin: 'guoluozangzuzizhizhou',
    province: '青海',
  },
  { code: 'GUYUAN', name: '固原', pinyin: 'guyuan', province: '宁夏' },
  { code: 'HAERBIN', name: '哈尔滨', pinyin: 'haerbin', province: '黑龙江' },
  {
    code: 'HAIBEIZANGZUZIZHIZHOU',
    name: '海北藏族自治州',
    pinyin: 'haibeizangzuzizhizhou',
    province: '青海',
  },
  { code: 'HAIDONG', name: '海东', pinyin: 'haidong', province: '青海' },
  { code: 'HAIKOU', name: '海口', pinyin: 'haikou', province: '海南' },
  {
    code: 'HAINANZANGZUZIZHIZHOU',
    name: '海南藏族自治州',
    pinyin: 'hainanzangzuzizhizhou',
    province: '青海',
  },
  {
    code: 'HAIXIMENGGUZUZANGZUZIZHIZHOU',
    name: '海西蒙古族藏族自治州',
    pinyin: 'haiximengguzuzangzuzizhizhou',
    province: '青海',
  },
  { code: 'HAMI', name: '哈密', pinyin: 'hami', province: '新疆' },
  { code: 'HANDAN', name: '邯郸', pinyin: 'handan', province: '河北' },
  { code: 'HANZHONG', name: '汉中', pinyin: 'hanzhong', province: '陕西' },
  { code: 'HEBI', name: '鹤壁', pinyin: 'hebi', province: '河南' },
  { code: 'HECHI', name: '河池', pinyin: 'hechi', province: '广西' },
  { code: 'HEFEI', name: '合肥', pinyin: 'hefei', province: '安徽' },
  { code: 'HEGANG', name: '鹤岗', pinyin: 'hegang', province: '黑龙江' },
  { code: 'HEIHE', name: '黑河', pinyin: 'heihe', province: '黑龙江' },
  { code: 'HENGSHUI', name: '衡水', pinyin: 'hengshui', province: '河北' },
  { code: 'HENGYANG', name: '衡阳', pinyin: 'hengyang', province: '湖南' },
  { code: 'HETIANDIQU', name: '和田地区', pinyin: 'hetiandiqu', province: '新疆' },
  { code: 'HEYUAN', name: '河源', pinyin: 'heyuan', province: '广东' },
  { code: 'HEZE', name: '菏泽', pinyin: 'heze', province: '山东' },
  { code: 'HEZHOU', name: '贺州', pinyin: 'hezhou', province: '广西' },
  {
    code: 'HONGHEHANIZUYIZUZIZHIZHOU',
    name: '红河哈尼族彝族自治州',
    pinyin: 'honghehanizuyizuzizhizhou',
    province: '云南',
  },
  { code: 'HUAIAN', name: '淮安', pinyin: 'huaian', province: '江苏' },
  { code: 'HUAIBEI', name: '淮北', pinyin: 'huaibei', province: '安徽' },
  { code: 'HUAIHUA', name: '怀化', pinyin: 'huaihua', province: '湖南' },
  { code: 'HUAINAN', name: '淮南', pinyin: 'huainan', province: '安徽' },
  { code: 'HUANGGANG', name: '黄冈', pinyin: 'huanggang', province: '湖北' },
  {
    code: 'HUANGNANZANGZUZIZHIZHOU',
    name: '黄南藏族自治州',
    pinyin: 'huangnanzangzuzizhizhou',
    province: '青海',
  },
  { code: 'HUANGSHAN', name: '黄山', pinyin: 'huangshan', province: '安徽' },
  { code: 'HUANGSHI', name: '黄石', pinyin: 'huangshi', province: '湖北' },
  { code: 'HUHEHAOTE', name: '呼和浩特', pinyin: 'huhehaote', province: '内蒙古' },
  { code: 'HUIZHOU', name: '惠州', pinyin: 'huizhou', province: '广东' },
  { code: 'HULUDAO', name: '葫芦岛', pinyin: 'huludao', province: '辽宁' },
  { code: 'HULUNBEIER', name: '呼伦贝尔', pinyin: 'hulunbeier', province: '内蒙古' },
  { code: 'HUZHOU', name: '湖州', pinyin: 'huzhou', province: '浙江' },
  { code: 'JIAMUSI', name: '佳木斯', pinyin: 'jiamusi', province: '黑龙江' },
  { code: 'JIAN', name: '吉安', pinyin: 'jian', province: '江西' },
  { code: 'JIANGMEN', name: '江门', pinyin: 'jiangmen', province: '广东' },
  { code: 'JIAOZUO', name: '焦作', pinyin: 'jiaozuo', province: '河南' },
  { code: 'JIAXING', name: '嘉兴', pinyin: 'jiaxing', province: '浙江' },
  { code: 'JIAYUGUAN', name: '嘉峪关', pinyin: 'jiayuguan', province: '甘肃' },
  { code: 'JIEYANG', name: '揭阳', pinyin: 'jieyang', province: '广东' },
  { code: 'JILIN', name: '吉林', pinyin: 'jilin', province: '吉林' },
  { code: 'JINAN', name: '济南', pinyin: 'jinan', province: '山东' },
  { code: 'JINCHANG', name: '金昌', pinyin: 'jinchang', province: '甘肃' },
  { code: 'JINCHENG', name: '晋城', pinyin: 'jincheng', province: '山西' },
  { code: 'JINGDEZHEN', name: '景德镇', pinyin: 'jingdezhen', province: '江西' },
  { code: 'JINGMEN', name: '荆门', pinyin: 'jingmen', province: '湖北' },
  { code: 'JINGZHOU', name: '荆州', pinyin: 'jingzhou', province: '湖北' },
  { code: 'JINHUA', name: '金华', pinyin: 'jinhua', province: '浙江' },
  { code: 'JINING', name: '济宁', pinyin: 'jining', province: '山东' },
  { code: 'JINZHONG', name: '晋中', pinyin: 'jinzhong', province: '山西' },
  { code: 'JINZHOU', name: '锦州', pinyin: 'jinzhou', province: '辽宁' },
  { code: 'JIUJIANG', name: '九江', pinyin: 'jiujiang', province: '江西' },
  { code: 'JIUQUAN', name: '酒泉', pinyin: 'jiuquan', province: '甘肃' },
  { code: 'JIXI', name: '鸡西', pinyin: 'jixi', province: '黑龙江' },
  { code: 'KAIFENG', name: '开封', pinyin: 'kaifeng', province: '河南' },
  { code: 'KASHENDIQU', name: '喀什地区', pinyin: 'kashendiqu', province: '新疆' },
  { code: 'KELAMAYI', name: '克拉玛依', pinyin: 'kelamayi', province: '新疆' },
  {
    code: 'KEZILESUKEERKEZIZIZHIZHOU',
    name: '克孜勒苏柯尔克孜自治州',
    pinyin: 'kezilesukeerkezizizhizhou',
    province: '新疆',
  },
  { code: 'KUNMING', name: '昆明', pinyin: 'kunming', province: '云南' },
  { code: 'LAIBIN', name: '来宾', pinyin: 'laibin', province: '广西' },
  { code: 'LANGFANG', name: '廊坊', pinyin: 'langfang', province: '河北' },
  { code: 'LANZHOU', name: '兰州', pinyin: 'lanzhou', province: '甘肃' },
  { code: 'LASA', name: '拉萨', pinyin: 'lasa', province: '西藏' },
  { code: 'LESHAN', name: '乐山', pinyin: 'leshan', province: '四川' },
  {
    code: 'LIANGSHANYIZUZIZHIZHOU',
    name: '凉山彝族自治州',
    pinyin: 'liangshanyizuzizhizhou',
    province: '四川',
  },
  { code: 'LIANYUNGANG', name: '连云港', pinyin: 'lianyungang', province: '江苏' },
  { code: 'LIAOCHENG', name: '聊城', pinyin: 'liaocheng', province: '山东' },
  { code: 'LIAOYANG', name: '辽阳', pinyin: 'liaoyang', province: '辽宁' },
  { code: 'LIAOYUAN', name: '辽源', pinyin: 'liaoyuan', province: '吉林' },
  { code: 'LIJIANG', name: '丽江', pinyin: 'lijiang', province: '云南' },
  { code: 'LINCANG', name: '临沧', pinyin: 'lincang', province: '云南' },
  { code: 'LINFEN', name: '临汾', pinyin: 'linfen', province: '山西' },
  {
    code: 'LINXIAHUIZUZIZHIZHOU',
    name: '临夏回族自治州',
    pinyin: 'linxiahuizuzizhizhou',
    province: '甘肃',
  },
  { code: 'LINYI', name: '临沂', pinyin: 'linyi', province: '山东' },
  { code: 'LINZHI', name: '林芝', pinyin: 'linzhi', province: '西藏' },
  { code: 'LISHUI', name: '丽水', pinyin: 'lishui', province: '浙江' },
  { code: 'LIUPANSHUI', name: '六盘水', pinyin: 'liupanshui', province: '贵州' },
  { code: 'LIUZHOU', name: '柳州', pinyin: 'liuzhou', province: '广西' },
  { code: 'LLIANG', name: '吕梁', pinyin: 'lliang', province: '山西' },
  { code: 'LONGNAN', name: '陇南', pinyin: 'longnan', province: '甘肃' },
  { code: 'LONGYAN', name: '龙岩', pinyin: 'longyan', province: '福建' },
  { code: 'LOUDI', name: '娄底', pinyin: 'loudi', province: '湖南' },
  { code: 'LUAN', name: '六安', pinyin: 'luan', province: '安徽' },
  { code: 'LUOHE', name: '漯河', pinyin: 'luohe', province: '河南' },
  { code: 'LUOYANG', name: '洛阳', pinyin: 'luoyang', province: '河南' },
  { code: 'LUZHOU', name: '泸州', pinyin: 'luzhou', province: '四川' },
  { code: 'MAANSHAN', name: '马鞍山', pinyin: 'maanshan', province: '安徽' },
  { code: 'MAOMING', name: '茂名', pinyin: 'maoming', province: '广东' },
  { code: 'MEISHAN', name: '眉山', pinyin: 'meishan', province: '四川' },
  { code: 'MEIZHOU', name: '梅州', pinyin: 'meizhou', province: '广东' },
  { code: 'MIANYANG', name: '绵阳', pinyin: 'mianyang', province: '四川' },
  { code: 'MUDANJIANG', name: '牡丹江', pinyin: 'mudanjiang', province: '黑龙江' },
  { code: 'NANCHANG', name: '南昌', pinyin: 'nanchang', province: '江西' },
  { code: 'NANCHONG', name: '南充', pinyin: 'nanchong', province: '四川' },
  { code: 'NANJING', name: '南京', pinyin: 'nanjing', province: '江苏' },
  { code: 'NANNING', name: '南宁', pinyin: 'nanning', province: '广西' },
  { code: 'NANPING', name: '南平', pinyin: 'nanping', province: '福建' },
  { code: 'NANTONG', name: '南通', pinyin: 'nantong', province: '江苏' },
  { code: 'NANYANG', name: '南阳', pinyin: 'nanyang', province: '河南' },
  { code: 'NAQU', name: '那曲', pinyin: 'naqu', province: '西藏' },
  { code: 'NEIJIANG', name: '内江', pinyin: 'neijiang', province: '四川' },
  { code: 'NINGBO', name: '宁波', pinyin: 'ningbo', province: '浙江' },
  { code: 'NINGDE', name: '宁德', pinyin: 'ningde', province: '福建' },
  {
    code: 'NUJIANGLISUZUZIZHIZHOU',
    name: '怒江傈僳族自治州',
    pinyin: 'nujianglisuzuzizhizhou',
    province: '云南',
  },
  { code: 'PANJIN', name: '盘锦', pinyin: 'panjin', province: '辽宁' },
  { code: 'PANZHIHUA', name: '攀枝花', pinyin: 'panzhihua', province: '四川' },
  { code: 'PINGDINGSHAN', name: '平顶山', pinyin: 'pingdingshan', province: '河南' },
  { code: 'PINGLIANG', name: '平凉', pinyin: 'pingliang', province: '甘肃' },
  { code: 'PINGXIANG', name: '萍乡', pinyin: 'pingxiang', province: '江西' },
  { code: 'PUER', name: '普洱', pinyin: 'puer', province: '云南' },
  { code: 'PUTIAN', name: '莆田', pinyin: 'putian', province: '福建' },
  { code: 'PUYANG', name: '濮阳', pinyin: 'puyang', province: '河南' },
  {
    code: 'QIANDONGNANMIAOZUDONGZUZIZHIZHOU',
    name: '黔东南苗族侗族自治州',
    pinyin: 'qiandongnanmiaozudongzuzizhizhou',
    province: '贵州',
  },
  {
    code: 'QIANNANBUYIZUMIAOZUZIZHIZHOU',
    name: '黔南布依族苗族自治州',
    pinyin: 'qiannanbuyizumiaozuzizhizhou',
    province: '贵州',
  },
  {
    code: 'QIANXINANBUYIZUMIAOZUZIZHIZHOU',
    name: '黔西南布依族苗族自治州',
    pinyin: 'qianxinanbuyizumiaozuzizhizhou',
    province: '贵州',
  },
  { code: 'QINGDAO', name: '青岛', pinyin: 'qingdao', province: '山东' },
  { code: 'QINGYANG', name: '庆阳', pinyin: 'qingyang', province: '甘肃' },
  { code: 'QINGYUAN', name: '清远', pinyin: 'qingyuan', province: '广东' },
  { code: 'QINHUANGDAO', name: '秦皇岛', pinyin: 'qinhuangdao', province: '河北' },
  { code: 'QINZHOU', name: '钦州', pinyin: 'qinzhou', province: '广西' },
  { code: 'QIQIHAER', name: '齐齐哈尔', pinyin: 'qiqihaer', province: '黑龙江' },
  { code: 'QITAIHE', name: '七台河', pinyin: 'qitaihe', province: '黑龙江' },
  { code: 'QUANZHOU', name: '泉州', pinyin: 'quanzhou', province: '福建' },
  { code: 'QUJING', name: '曲靖', pinyin: 'qujing', province: '云南' },
  { code: 'QUZHOU', name: '衢州', pinyin: 'quzhou', province: '浙江' },
  { code: 'RIKAZE', name: '日喀则', pinyin: 'rikaze', province: '西藏' },
  { code: 'RIZHAO', name: '日照', pinyin: 'rizhao', province: '山东' },
  { code: 'SANMENXIA', name: '三门峡', pinyin: 'sanmenxia', province: '河南' },
  { code: 'SANMING', name: '三明', pinyin: 'sanming', province: '福建' },
  { code: 'SANSHA', name: '三沙', pinyin: 'sansha', province: '海南' },
  { code: 'SANYA', name: '三亚', pinyin: 'sanya', province: '海南' },
  { code: 'SHANGLUO', name: '商洛', pinyin: 'shangluo', province: '陕西' },
  { code: 'SHANGQIU', name: '商丘', pinyin: 'shangqiu', province: '河南' },
  { code: 'SHANGRAO', name: '上饶', pinyin: 'shangrao', province: '江西' },
  { code: 'SHANNAN', name: '山南', pinyin: 'shannan', province: '西藏' },
  { code: 'SHANTOU', name: '汕头', pinyin: 'shantou', province: '广东' },
  { code: 'SHANWEI', name: '汕尾', pinyin: 'shanwei', province: '广东' },
  { code: 'SHAOGUAN', name: '韶关', pinyin: 'shaoguan', province: '广东' },
  { code: 'SHAOXING', name: '绍兴', pinyin: 'shaoxing', province: '浙江' },
  { code: 'SHAOYANG', name: '邵阳', pinyin: 'shaoyang', province: '湖南' },
  { code: 'SHENYANG', name: '沈阳', pinyin: 'shenyang', province: '辽宁' },
  { code: 'SHIJIAZHUANG', name: '石家庄', pinyin: 'shijiazhuang', province: '河北' },
  { code: 'SHIYAN', name: '十堰', pinyin: 'shiyan', province: '湖北' },
  { code: 'SHIZUISHAN', name: '石嘴山', pinyin: 'shizuishan', province: '宁夏' },
  { code: 'SHUANGYASHAN', name: '双鸭山', pinyin: 'shuangyashan', province: '黑龙江' },
  { code: 'SHUOZHOU', name: '朔州', pinyin: 'shuozhou', province: '山西' },
  { code: 'SIPING', name: '四平', pinyin: 'siping', province: '吉林' },
  { code: 'SONGYUAN', name: '松原', pinyin: 'songyuan', province: '吉林' },
  { code: 'SUIHUA', name: '绥化', pinyin: 'suihua', province: '黑龙江' },
  { code: 'SUINING', name: '遂宁', pinyin: 'suining', province: '四川' },
  { code: 'SUIZHOU', name: '随州', pinyin: 'suizhou', province: '湖北' },
  { code: 'SUQIAN', name: '宿迁', pinyin: 'suqian', province: '江苏' },
  { code: 'SUZHOU', name: '苏州', pinyin: 'suzhou', province: '江苏' },
  { code: 'SUZHOU_AHS', name: '宿州', pinyin: 'suzhou', province: '安徽' },
  { code: 'TACHENGDIQU', name: '塔城地区', pinyin: 'tachengdiqu', province: '新疆' },
  { code: 'TAIAN', name: '泰安', pinyin: 'taian', province: '山东' },
  { code: 'TAIBEI', name: '台北', pinyin: 'taibei', province: '台湾' },
  { code: 'TAIYUAN', name: '太原', pinyin: 'taiyuan', province: '山西' },
  { code: 'TAIZHONG', name: '台中', pinyin: 'taizhong', province: '台湾' },
  { code: 'TAIZHOU_ZJS', name: '台州', pinyin: 'taizhou', province: '浙江' },
  { code: 'TAIZHOU', name: '泰州', pinyin: 'taizhou', province: '江苏' },
  { code: 'TANGSHAN', name: '唐山', pinyin: 'tangshan', province: '河北' },
  { code: 'TIANJIN', name: '天津', pinyin: 'tianjin', province: '' },
  { code: 'TIANSHUI', name: '天水', pinyin: 'tianshui', province: '甘肃' },
  { code: 'TIELING', name: '铁岭', pinyin: 'tieling', province: '辽宁' },
  { code: 'TONGCHUAN', name: '铜川', pinyin: 'tongchuan', province: '陕西' },
  { code: 'TONGHUA', name: '通化', pinyin: 'tonghua', province: '吉林' },
  { code: 'TONGLIAO', name: '通辽', pinyin: 'tongliao', province: '内蒙古' },
  { code: 'TONGLING', name: '铜陵', pinyin: 'tongling', province: '安徽' },
  { code: 'TONGREN', name: '铜仁', pinyin: 'tongren', province: '贵州' },
  { code: 'TULUFAN', name: '吐鲁番', pinyin: 'tulufan', province: '新疆' },
  { code: 'WEIFANG', name: '潍坊', pinyin: 'weifang', province: '山东' },
  { code: 'WEIHAI', name: '威海', pinyin: 'weihai', province: '山东' },
  { code: 'WEINAN', name: '渭南', pinyin: 'weinan', province: '陕西' },
  {
    code: 'WENSHANZHUANGZUMIAOZUZIZHIZHOU',
    name: '文山壮族苗族自治州',
    pinyin: 'wenshanzhuangzumiaozuzizhizhou',
    province: '云南',
  },
  { code: 'WENZHOU', name: '温州', pinyin: 'wenzhou', province: '浙江' },
  { code: 'WUHAI', name: '乌海', pinyin: 'wuhai', province: '内蒙古' },
  { code: 'WUHAN', name: '武汉', pinyin: 'wuhan', province: '湖北' },
  { code: 'WUHU', name: '芜湖', pinyin: 'wuhu', province: '安徽' },
  { code: 'WULANCHABU', name: '乌兰察布', pinyin: 'wulanchabu', province: '内蒙古' },
  { code: 'WULUMUQI', name: '乌鲁木齐', pinyin: 'wulumuqi', province: '新疆' },
  { code: 'WUWEI', name: '武威', pinyin: 'wuwei', province: '甘肃' },
  { code: 'WUXI', name: '无锡', pinyin: 'wuxi', province: '江苏' },
  { code: 'WUZHONG', name: '吴忠', pinyin: 'wuzhong', province: '宁夏' },
  { code: 'WUZHOU', name: '梧州', pinyin: 'wuzhou', province: '广西' },
  { code: 'XIAMEN', name: '厦门', pinyin: 'xiamen', province: '福建' },
  { code: 'XIAN', name: '西安', pinyin: 'xian', province: '陕西' },
  { code: 'HONGKONG', name: '香港', pinyin: 'xianggang', province: '' },
  { code: 'XIANGTAN', name: '湘潭', pinyin: 'xiangtan', province: '湖南' },
  {
    code: 'XIANGXITUJIAZUMIAOZUZIZHIZHOU',
    name: '湘西土家族苗族自治州',
    pinyin: 'xiangxitujiazumiaozuzizhizhou',
    province: '湖南',
  },
  { code: 'XIANGYANG', name: '襄阳', pinyin: 'xiangyang', province: '湖北' },
  { code: 'XIANNING', name: '咸宁', pinyin: 'xianning', province: '湖北' },
  { code: 'XIANYANG', name: '咸阳', pinyin: 'xianyang', province: '陕西' },
  { code: 'XIAOGAN', name: '孝感', pinyin: 'xiaogan', province: '湖北' },
  { code: 'XILINGUOLEMENG', name: '锡林郭勒盟', pinyin: 'xilinguolemeng', province: '内蒙古' },
  { code: 'XINGANMENG', name: '兴安盟', pinyin: 'xinganmeng', province: '内蒙古' },
  { code: 'XINGTAI', name: '邢台', pinyin: 'xingtai', province: '河北' },
  { code: 'XINING', name: '西宁', pinyin: 'xining', province: '青海' },
  { code: 'XINXIANG', name: '新乡', pinyin: 'xinxiang', province: '河南' },
  { code: 'XINYANG', name: '信阳', pinyin: 'xinyang', province: '河南' },
  { code: 'XINYU', name: '新余', pinyin: 'xinyu', province: '江西' },
  { code: 'XINZHOU', name: '忻州', pinyin: 'xinzhou', province: '山西' },
  {
    code: 'XISHUANGBANNADAIZUZIZHIZHOU',
    name: '西双版纳傣族自治州',
    pinyin: 'xishuangbannadaizuzizhizhou',
    province: '云南',
  },
  { code: 'XUANCHENG', name: '宣城', pinyin: 'xuancheng', province: '安徽' },
  { code: 'XUCHANG', name: '许昌', pinyin: 'xuchang', province: '河南' },
  { code: 'XUZHOU', name: '徐州', pinyin: 'xuzhou', province: '江苏' },
  { code: 'YAAN', name: '雅安', pinyin: 'yaan', province: '四川' },
  { code: 'YANAN', name: '延安', pinyin: 'yanan', province: '陕西' },
  {
    code: 'YANBIANCHAOXIANZUZIZHIZHOU',
    name: '延边朝鲜族自治州',
    pinyin: 'yanbianchaoxianzuzizhizhou',
    province: '吉林',
  },
  { code: 'YANCHENG', name: '盐城', pinyin: 'yancheng', province: '江苏' },
  { code: 'YANGJIANG', name: '阳江', pinyin: 'yangjiang', province: '广东' },
  { code: 'YANGQUAN', name: '阳泉', pinyin: 'yangquan', province: '山西' },
  { code: 'YANGZHOU', name: '扬州', pinyin: 'yangzhou', province: '江苏' },
  { code: 'YANTAI', name: '烟台', pinyin: 'yantai', province: '山东' },
  { code: 'YIBIN', name: '宜宾', pinyin: 'yibin', province: '四川' },
  { code: 'YICHANG', name: '宜昌', pinyin: 'yichang', province: '湖北' },
  { code: 'YICHUN', name: '伊春', pinyin: 'yichun', province: '黑龙江' },
  { code: 'YICHUN_JXS', name: '宜春', pinyin: 'yichun', province: '江西' },
  {
    code: 'YILIHASAKEZIZHIZHOU',
    name: '伊犁哈萨克自治州',
    pinyin: 'yilihasakezizhizhou',
    province: '新疆',
  },
  { code: 'YINCHUAN', name: '银川', pinyin: 'yinchuan', province: '宁夏' },
  { code: 'YINGKOU', name: '营口', pinyin: 'yingkou', province: '辽宁' },
  { code: 'YINGTAN', name: '鹰潭', pinyin: 'yingtan', province: '江西' },
  { code: 'YIYANG', name: '益阳', pinyin: 'yiyang', province: '湖南' },
  { code: 'YONGZHOU', name: '永州', pinyin: 'yongzhou', province: '湖南' },
  { code: 'YUEYANG', name: '岳阳', pinyin: 'yueyang', province: '湖南' },
  { code: 'YULIN_SXS', name: '榆林', pinyin: 'yulin', province: '陕西' },
  { code: 'YULIN', name: '玉林', pinyin: 'yulin', province: '广西' },
  { code: 'YUNCHENG', name: '运城', pinyin: 'yuncheng', province: '山西' },
  { code: 'YUNFU', name: '云浮', pinyin: 'yunfu', province: '广东' },
  {
    code: 'YUSHUZANGZUZIZHIZHOU',
    name: '玉树藏族自治州',
    pinyin: 'yushuzangzuzizhizhou',
    province: '青海',
  },
  { code: 'YUXI', name: '玉溪', pinyin: 'yuxi', province: '云南' },
  { code: 'ZAOZHUANG', name: '枣庄', pinyin: 'zaozhuang', province: '山东' },
  { code: 'ZHANGJIAJIE', name: '张家界', pinyin: 'zhangjiajie', province: '湖南' },
  { code: 'ZHANGJIAKOU', name: '张家口', pinyin: 'zhangjiakou', province: '河北' },
  { code: 'ZHANGYE', name: '张掖', pinyin: 'zhangye', province: '甘肃' },
  { code: 'ZHANGZHOU', name: '漳州', pinyin: 'zhangzhou', province: '福建' },
  { code: 'ZHANJIANG', name: '湛江', pinyin: 'zhanjiang', province: '广东' },
  { code: 'ZHAOQING', name: '肇庆', pinyin: 'zhaoqing', province: '广东' },
  { code: 'ZHAOTONG', name: '昭通', pinyin: 'zhaotong', province: '云南' },
  { code: 'ZHENGZHOU', name: '郑州', pinyin: 'zhengzhou', province: '河南' },
  { code: 'ZHENJIANG', name: '镇江', pinyin: 'zhenjiang', province: '江苏' },
  { code: 'ZHONGSHAN', name: '中山', pinyin: 'zhongshan', province: '广东' },
  { code: 'ZHONGWEI', name: '中卫', pinyin: 'zhongwei', province: '宁夏' },
  { code: 'ZHOUKOU', name: '周口', pinyin: 'zhoukou', province: '河南' },
  { code: 'ZHOUSHAN', name: '舟山', pinyin: 'zhoushan', province: '浙江' },
  { code: 'ZHUHAI', name: '珠海', pinyin: 'zhuhai', province: '广东' },
  { code: 'ZHUMADIAN', name: '驻马店', pinyin: 'zhumadian', province: '河南' },
  { code: 'ZHUZHOU', name: '株洲', pinyin: 'zhuzhou', province: '湖南' },
  { code: 'ZIBO', name: '淄博', pinyin: 'zibo', province: '山东' },
  { code: 'ZIGONG', name: '自贡', pinyin: 'zigong', province: '四川' },
  { code: 'ZIYANG', name: '资阳', pinyin: 'ziyang', province: '四川' },
  { code: 'ZUNYI', name: '遵义', pinyin: 'zunyi', province: '贵州' },
];

const SEARCH_LIMIT = 8;

/** Chinese label for a city code; `未标注城市` when the profile has none. */
export function cityName(code: string | null): string {
  if (code === null || code.trim().length === 0) {
    return '未标注城市';
  }
  const found = CITY_OPTIONS.find((option) => option.code === code.trim().toUpperCase());
  return found?.name ?? code;
}

/** Text the combobox shows for a stored code; empty keeps the placeholder. */
export function cityInputText(code: string): string {
  return code.trim() === '' ? '' : cityName(code);
}

/** Options for a `<picker>`: the labels it shows. */
export function cityLabels(): string[] {
  return CITY_OPTIONS.map((option) => option.name);
}

/** The code behind the label a picker selected. */
export function cityCodeAt(index: number): string {
  return CITY_OPTIONS[index]?.code ?? '';
}

/** Where a given code sits in the picker, so the sheet can preselect it. */
export function cityIndexOf(code: string): number {
  const found = CITY_OPTIONS.findIndex((option) => option.code === code.trim().toUpperCase());
  return found < 0 ? 0 : found;
}

/** Selectable cities only: the first entry is the filter's "不限" placeholder. */
export function cityChoices(): readonly CityOption[] {
  return CITY_OPTIONS.filter((option) => option.code !== '');
}

/**
 * Search by Chinese name, pinyin, code or province. Prefixes rank first, so
 * typing "cheng" shows 成都 before any incidental substring match.
 */
export function searchCities(query: string, limit = SEARCH_LIMIT): CityOption[] {
  const q = query.trim().toLowerCase();
  if (q === '') {
    return [...cityChoices().slice(0, limit)];
  }

  const scored: { option: CityOption; rank: number }[] = [];
  for (const option of cityChoices()) {
    const name = option.name.toLowerCase();
    const pinyin = option.pinyin.toLowerCase();
    const code = option.code.toLowerCase();
    const province = option.province.toLowerCase();
    let rank = Number.MAX_SAFE_INTEGER;
    if (name === q || pinyin === q || code === q) {
      rank = 0;
    } else if (name.startsWith(q) || pinyin.startsWith(q) || code.startsWith(q)) {
      rank = 1;
    } else if (name.includes(q) || pinyin.includes(q) || code.includes(q)) {
      rank = 2;
    } else if (province.includes(q)) {
      rank = 3;
    }
    if (rank !== Number.MAX_SAFE_INTEGER) {
      scored.push({ option, rank });
    }
  }

  scored.sort(
    (left, right) =>
      left.rank - right.rank || left.option.pinyin.localeCompare(right.option.pinyin),
  );
  return scored.slice(0, limit).map((entry) => entry.option);
}

/**
 * A plain `<picker>` for the profile page: the labels are Chinese names only —
 * no pinyin, no codes — while the code behind each label stays the stable
 * value the API stores. The first row clears the field.
 */
export interface CityPickerOption {
  label: string;
  code: string;
}

const CITY_PICKER_OPTIONS: readonly CityPickerOption[] = [
  { label: '不填写', code: '' },
  ...cityChoices().map((option) => ({ label: option.name, code: option.code })),
];

export function cityPickerLabels(): string[] {
  return CITY_PICKER_OPTIONS.map((option) => option.label);
}

export function cityPickerCodeAt(index: number): string {
  return CITY_PICKER_OPTIONS[index]?.code ?? '';
}

export function cityPickerLabelAt(index: number): string {
  return CITY_PICKER_OPTIONS[index]?.label ?? '不填写';
}

export function cityPickerIndexForCode(code: string): number {
  const found = CITY_PICKER_OPTIONS.findIndex(
    (option) => option.code === code.trim().toUpperCase(),
  );
  return found < 0 ? 0 : found;
}
