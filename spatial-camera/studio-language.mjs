// The inspector updates the DOM for presets, panel controls and the live surface probe.
// Keep the source prompts for toggling languages without reloading the renderer.
const labels={
  '模型调试':'MODEL INSPECTOR','返回车控':'Controls','部件与材质调试':'Parts & materials',
  '无缝摄影棚':'Studio','正在载入车身与座舱':'Loading body and cabin','正在准备光照与材质':'Preparing lights and materials',
  '正在载入车辆':'Loading vehicle','网络波动，正在重连':'Reconnecting','重试':'Retry','当前浏览器未启用 WebGL 2':'WebGL 2 is unavailable',
  '三维画面已中断':'Rendering interrupted','三维资源加载失败':'Could not load the 3D scene',
  '已存于本浏览器':'Saved locally','仅本次浏览':'This session','设置保存在当前浏览器，不会发送至服务器。':'Preferences stay in this browser.',
  '仅保存于本浏览器':'Saved locally','本地保存失败':'Could not save','局部放大':'Zoom to part','标出朝向疑点':'Flag reversed faces',
  '返回整车':'Full vehicle','查看整件':'Whole part','拖动环视　·　双击定位　·　滚轮缩放':'Drag to orbit · Double-click to focus · Scroll to zoom',
  '三维车身，拖动旋转':'3D model, drag to rotate','放大':'Zoom in','缩小':'Zoom out','复位':'Reset','车辆调试':'Model inspector',
  '斑马纹检查':'Zebra check','自定义车漆':'Custom paint','棚灯扫光':'Sweep lights','全车复位':'Reset view','HDR 旋转':'Rotate HDR',
  '曲面细节':'Surface details','舱盖边缘':'Hood edge','翼子板':'Fender','前轮拱':'Front arch','后轮拱':'Rear arch',
  '前把手':'Front handle','后把手':'Rear handle','后肩线':'Rear shoulder','车顶边':'Roof edge',
  '前缘':'Leading edge','侧裙':'Side skirt','前唇':'Front lip','尾盖':'Trunk lid','曲面诊断方式':'Surface analysis',
  '反射线':'Zebra','等照度线':'Isophotes','柔光带':'Soft bands','法线变化':'Normals','遮蔽':'Occlusion',
  '条纹密度':'Density','条纹角度':'Angle','扫线相位':'Phase','流动速度':'Sweep speed','仅车漆':'Paint only',
  '插值法线':'Smooth normals','暂停流动':'Pause sweep','重置条纹':'Reset stripes','车门与舱盖':'Doors & lids',
  '全开':'Open all','仅四门':'Doors only','全关':'Close all','前舱盖':'Hood','后备厢盖':'Trunk',
  '左前门':'Front left','右前门':'Front right','左后门':'Rear left','右后门':'Rear right',
  '同步调整六个开合件的角度':'Adjust all doors and lids','内饰与隐私玻璃':'Interior & glass','配色 · 深浅':'Color & tint',
  '内饰':'Interior','黑白':'Two-tone','全黑':'All black','侧窗和天窗':'Windows and roof',
  '玻璃':'Glass','标准':'Standard','隐私':'Privacy','玻璃深浅':'Tint','场景灯光':'Lighting',
  '棚景 · 曝光':'Studio & exposure','自选色':'Custom','浅灰':'Light gray','夜景':'Night','棚景颜色':'Backdrop',
  '环境亮度':'Exposure','车辆灯光':'Vehicle lights','光束 · 转向':'Beams & signals','关闭':'Off','日行':'DRL','近光':'Low beam',
  '远光':'High beam','前向雾天宽光模拟':'Wide beam preview','宽光':'Wide beam','前后转向灯':'Turn signals',
  '左转':'Left','右转':'Right','双闪':'Hazard','尾灯':'Taillights','后雾灯':'Rear fog','灯柱与光晕':'Beams & flare',
  '宽光与后雾灯为效果模拟，原车模没有可确认的独立前雾灯。':'Wide beam and rear fog are simulated. A separate front fog lamp could not be verified on this model.',
  '轮毂与外景':'Wheels & reflections','内筒遮蔽':'Barrel AO','轮毂与环境':'Environment','滚动演示':'Spin wheels',
  '轮毂':'Wheel','正面':'Head-on','斜侧':'Oblique','轮辐':'Spoke','右前轮':'Front right','内胎肩':'Inner shoulder','底盘下方':'Underbody','左后轮':'Rear left',
  '轮毂表面':'Wheel finish','轮腔遮蔽对照 · 开':'Wheel well AO · On','轮腔遮蔽对照 · 关':'Wheel well AO · Off',
  '亮黑金属':'Gloss black','亮银':'Silver','反射场景':'Scene','摄影棚':'Studio','晨曦大桥':'Bridge at dawn',
  '都市街区':'City streets','隧道':'Tunnel','海岸公路':'Coastal road','夜街':'Night street','充电站':'Charging station',
  '外景占比':'Blend','外景占比只调节轮组。拖动 HDR 旋转，比较同一机位的亮暗变化。':'Blend only affects the wheels. Rotate the HDR to compare reflections from the same angle.',
  '诊断工具':'Diagnostics','布线 · 遮蔽':'Mesh & AO','三角布线':'Wireframe','点选查面':'Pick a face','AO 开':'AO on','AO 关':'AO off',
  '法线贴图 开':'Normal map on','法线贴图 关':'Normal map off','遮蔽开':'AO on','遮蔽关':'AO off','查看遮蔽灰度':'AO grayscale',
  '玻璃已修正':'Glass fixed','随开度遮蔽':'Dynamic AO','窗框已修正':'Frame fixed','遮蔽诊断':'AO diagnostics',
  '切换轮腔遮蔽，检查内筒、胎肩和远侧车轮。开启滚动演示时，轮拱阴影应留在车身下方。':'Toggle wheel well AO to inspect the barrel, tire shoulder and far wheels. Arch shadows should stay under the body as the wheels turn.',
  '更多机位':'More angles','车身 · 座舱':'Body & cabin','光影机位':'Lighting angles','全车':'Full vehicle',
  '俯瞰':'High angle','车肩':'Shoulder','左镜':'Left mirror','右镜':'Right mirror','胎壁':'Sidewall','胎肩':'Tire edge',
  '俯侧光':'Side light','侧窗':'Side glass','天幕':'Glass roof','前侧窗':'Front window','后侧窗':'Rear window',
  '亮黑轮':'Black wheel','轮辐角':'Spoke angle','雨刷槽':'Wiper bay','风挡底':'Cowl','开前舱':'Open hood',
  '副驾侧':'Passenger','后排':'Rear seats','前排':'Front seats','中控':'Console','正上方':'Top view',
  '右后轮拱':'Right rear arch','右后侧围':'Right quarter','下护板':'Valance','尾灯转角':'Tail corner',
  '左后轮拱':'Left rear arch','左后侧围':'Left quarter','护板下沿':'Lower edge','右灯转角':'Right corner',
  '左前轮拱':'Left front arch','右前轮拱':'Right front arch','接缝':'Panel gap','后杠折边':'Rear lip',
  '左灯座':'Left housing','右灯座':'Right housing','低后视':'Low rear','左尾灯':'Left taillight',
  '右尾灯':'Right taillight','灯侧面':'Lamp profile','顶边':'Roof rail','左 A 柱':'Left A-pillar','右 A 柱':'Right A-pillar',
  '前座背':'Seatback','肩缝':'Shoulder gap','左前轮':'Front left','右后轮':'Rear right','正前':'Front','光束':'Beam','正后':'Rear',
  '前灯':'Headlight','后三角窗':'Quarter glass','风挡':'Windshield','后窗':'Rear glass','侧面':'Profile',
  '前标':'Front badge','尾标':'Rear badge','灯罩':'Lens','前备厢':'Frunk','后备厢':'Trunk','俯视':'Overhead',
  '门内饰':'Door trim','左侧':'Left side','右侧':'Right side','座舱':'Cabin','厢内':'Cargo bay',
  '双击定位，滚轮缩放，右键平移。点选查面可读出零件编号与法线夹角。':'Double-click to focus, scroll to zoom and right-drag to pan. Pick a face to see its part number and normal angle.',
  '左前窗':'Front left','右前窗':'Front right','左后窗':'Rear left','右后窗':'Rear right',
  '主驾前移':'Driver slide','主驾升高':'Driver height','主驾后仰':'Driver recline',
  '副驾前移':'Passenger slide','副驾升高':'Passenger height','副驾后仰':'Passenger recline','后排放倒':'Rear fold',
  '开盖':'Port door','底板明度':'Base lightness','底板粗糙度':'Base roughness','孔缘反射':'Socket reflection',
  '指示灯亮度':'Indicator','金属度':'Metalness','底漆粗糙度':'Base roughness','清漆强度':'Clearcoat','清漆粗糙度':'Coat roughness',
  '环境反射':'Reflections','玻璃反射':'Reflections','玻璃粗糙度':'Roughness','前风挡深浅':'Windshield tint',
  '侧窗深浅':'Window tint','车顶深浅':'Roof tint','后窗深浅':'Rear tint','前灯反射':'Headlights','尾灯反射':'Taillights',
  '灯罩粗糙度':'Lens roughness','灯罩深浅':'Lens tint','车窗升降':'Windows','四窗独立':'Individual','观察侧窗':'Side window',
  '座椅调节':'Seats','前排 · 后排':'Front & rear','观察主驾':'Driver seat',
  '充电口与材质':'Charge port','左后':'Rear left','充电口全景':'Port view','车漆与清漆':'Paint & clearcoat',
  '双层反射':'Two layers','观察车肩':'Body shoulder','车身玻璃':'Glass','透光与反射':'Tint & reflection',
  '观察玻璃':'Glass view','车灯玻璃':'Lamp lenses','前灯 · 尾灯':'Front & rear','观察前灯':'Front lamp',
  '模拟充电中，暂停后可以关盖。':'Pause simulated charging to close the door.',
  '开盖可查看插座与触点。':'Open the door to see the socket and contacts.',
  '触点特写':'Contacts','铰链侧视':'Hinge','观察后排':'Rear seats','从后备厢看':'From trunk','观察尾灯':'Rear lamp',
  '全升':'All up','半降':'Halfway','全降':'All down','打开口盖':'Open port','关闭口盖':'Close port',
  '恢复充电口材质':'Reset port materials','放倒后排':'Fold rear seats','立起后排':'Raise rear seats',
  '后排整体折叠时，前座自动前移避让。立起后恢复原位置。':'Front seats slide forward as the rear row folds and return when it is raised.',
  '玻璃底色':'Base color','恢复默认参数':'Restore defaults',
  '深海蓝':'Ocean blue','珍珠白':'Pearl white','银灰':'Silver gray','绯红':'Crimson','黑色':'Black',
  '停止扫光':'Stop sweep','窗框原遮蔽':'Original frame AO','晨曦':'Dawn','都市':'City','海岸':'Coast','棚拍':'Studio',
  '暂停滚动':'Pause wheels','灯光关闭':'Lights off','日间行车灯':'Daytime running lights',
  '近光灯':'Low beam','远光灯':'High beam','雾天宽光模拟':'Wide beam preview','全部材质':'All materials','三角面法线':'Face normals',
  '沿折边缓慢扫过，换方向复查拐点。':'Sweep along the crease and change direction to check the transition.',
  '等照度线按法线和固定方向的夹角分带。':'Isophotes group surface normals by their angle to a fixed direction.',
  '柔光带便于观察大面起伏和肩线走向。':'Use soft bands to trace surface undulations and shoulder lines.',
  '蓝 → 青 → 橙红表示屏幕邻域的法线变化由缓到急。倒角也会变红。':'Blue to cyan to red indicates stronger changes in neighboring normals. Bevels can also appear red.',
  '越暗代表遮蔽越强。按 74% 环境可见度和 26% 顶光可见度显示，隐藏透明灯罩以查看衬底。':'Darker areas have more occlusion. This view blends 74% ambient and 26% overhead visibility and hides transparent lamp covers.',
  '遮蔽灰度　/　暗处受遮挡':'AO grayscale / Dark areas are occluded','遮蔽关闭':'Occlusion off','局部相对值':'Relative change',
  '面法线':'Face normals','请点击车身上的一个三角面':'Pick a triangle on the body','最长边':'Longest edge','长高比':'Aspect ratio',
  '法线最大夹角':'Max. normal angle','顶点遮蔽':'Vertex AO','AO 图':'AO map','法线图':'Normal map',
  '开':'On','关':'Off','无':'None','返回材质':'Materials','曲面检查':'Surface check','开始流动':'Start sweep',
  '仅闭合遮蔽':'Closed AO only','玻璃对照　/　旧版遮蔽':'Glass / Original AO','旧版遮蔽':'Original AO'
};

const match=new RegExp(Object.keys(labels).sort((a,b)=>b.length-a.length).join('|'),'gu');
const originals=new WeakMap();
const button=document.getElementById('studioLang');
const url=new URL(location.href);
const explicit=url.searchParams.get('lang');
let language='en';
try{if(localStorage.getItem('pharos-site-language')==='zh')language='zh'}catch{}
if(explicit==='zh'||explicit==='en')language=explicit;
const attrs=['aria-label','title'];
function translate(node,attr){
  const value=attr?node.getAttribute(attr):node.data;
  if(!value)return;
  let record=originals.get(node);
  const last=record?.[attr];
  if(!last&&!/[\u3400-\u9fff]/u.test(value))return;
  if(!record){record={};originals.set(node,record)}
  const original=last?.shown===value?last.original:value;
  const shown=language==='en'?original.replace(match,word=>labels[word]):original;
  record[attr]={original,shown};
  if(shown!==value){
    if(attr)node.setAttribute(attr,shown);
    else node.data=shown;
  }
}
function scan(node){
  if(node===button||node.parentElement===button)return;
  if(node.nodeType===3){translate(node,'');return}
  if(node.nodeType!==1||node.matches('style,script'))return;
  for(const attr of attrs)translate(node,attr);
  for(const child of node.childNodes)scan(child);
}
function renderLanguage(changed=false){
  const en=language==='en';
  document.documentElement.lang=en?'en':'zh-CN';
  button.textContent=en?'中文':'EN';
  button.setAttribute('aria-label',en?'Switch to Chinese':'切换为英文');
  document.title=en?'Model 3 · Parts & materials | PHAROS':'Model 3 · 部件与材质调试 | PHAROS';
  if(changed||explicit){
    url.searchParams.set('lang',language);
    url.hash=location.hash;
    history.replaceState(null,'',url);
    try{
      localStorage.setItem('pharos-site-language',language);
      localStorage.setItem('pharos-preview-language',language);
    }catch{}
  }
  const controls=new URL('./',url),home=new URL('../',url);
  const page=url.searchParams.get('from');
  if(/^[a-z]{1,16}$/.test(page||''))controls.hash=page;
  if(url.searchParams.has('lang')){
    controls.searchParams.set('lang',language);
    home.searchParams.set('lang',language);
  }
  document.getElementById('backControls').href=controls.href;
  document.getElementById('homeLink').href=home.href;
  scan(document.body);
  document.documentElement.classList.remove('localizing');
}
button.onclick=()=>{language=language==='en'?'zh':'en';renderLanguage(true)};
renderLanguage();
const observer=new MutationObserver(records=>{
  for(const m of records){
    if(m.type==='attributes'&&m.target!==button)translate(m.target,m.attributeName);
    else if(m.type==='characterData')scan(m.target);
    else for(const node of m.addedNodes)scan(node);
  }
});
observer.observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:attrs});
