export const domains = [
  {
    id: 'materials', name: '耗材设置', shortName: '耗材', icon: 'spool',
    brief: '换一卷料时，从这里检查它怎样熔化、冷却，以及喷嘴移动前怎样收料。',
    diagram: 'filament', code: 'FILAMENT',
  },
  {
    id: 'process', name: '工艺设置', shortName: '工艺', icon: 'layers',
    brief: '为眼前的模型选择分层方式、外壳和填充，再决定各段速度与支撑。',
    diagram: 'quality', code: 'PROCESS',
  },
];

export const groups = [
  {id:'filament',domain:'materials',name:'耗材丝',code:'FILAMENT',parent:'耗材丝设置 · 耗材丝',brief:'材料属性、喷嘴与热床温度，以及挤出流量。',color:'#efb983',tint:'#332b23'},
  {id:'cooling',domain:'materials',name:'部件冷却',code:'COOLING',parent:'耗材丝设置 · 冷却模式',brief:'看懂风量、层时间与短层减速的关系。',color:'#9dd6db',tint:'#203239'},
  {id:'retraction',domain:'materials',name:'回抽与耗材覆盖',code:'RETRACTION',parent:'耗材丝设置 · 参数覆盖',brief:'查看喷嘴空驶前后收料、恢复出丝的动作。',color:'#eeb694',tint:'#322924'},
  {id:'quality',domain:'process',name:'打印质量',code:'QUALITY',parent:'工艺 · 质量',brief:'层高、线宽、精度与表面的成形方式。',color:'#a5c9fa',tint:'#232c37'},
  {id:'strength',domain:'process',name:'模型强度',code:'STRENGTH',parent:'工艺 · 强度',brief:'剖开模型，看清外壳、顶面和内部骨架。',color:'#b6a5ed',tint:'#2e2938'},
  {id:'speed',domain:'process',name:'打印速度',code:'SPEED',parent:'工艺 · 速度',brief:'比较不同走线的速度和加速度。',color:'#96d9bb',tint:'#222f28'},
  {id:'support',domain:'process',name:'支撑设置',code:'SUPPORT',parent:'工艺 · 支撑',brief:'看看临时支架怎样托住悬空的结构。',color:'#a4d8de',tint:'#223033'},
  {id:'adhesion',domain:'process',name:'其他工艺',code:'OTHERS',parent:'工艺 · 其他',brief:'查看热床粘接与其他打印选项。',color:'#e4aca3',tint:'#322a29'},
];

export const domainFor = id => domains.find(domain => domain.id === id);
export const groupsFor = domainId => groups.filter(group => group.domain === domainId);
