export const domains = [
  {
    id: 'materials', name: '耗材设置', shortName: '耗材', icon: 'spool',
    brief: '换一卷料时，从这里检查它怎样熔化、冷却，以及喷嘴移动前怎样收料。',
  },
  {
    id: 'process', name: '工艺设置', shortName: '工艺', icon: 'layers',
    brief: '为眼前的模型选择分层方式、外壳和填充，再决定各段速度与支撑。',
  },
];

export const groups = [
  {id:'filament',domain:'materials',name:'耗材丝',parent:'耗材丝设置 · 耗材丝',brief:'材料属性、喷嘴与热床温度，以及挤出流量。'},
  {id:'cooling',domain:'materials',name:'部件冷却',parent:'耗材丝设置 · 冷却模式',brief:'看懂风量、层时间与短层减速的关系。'},
  {id:'retraction',domain:'materials',name:'回抽与耗材覆盖',parent:'耗材丝设置 · 参数覆盖',brief:'查看喷嘴空驶前后收料、恢复出丝的动作。'},
  {id:'quality',domain:'process',name:'打印质量',parent:'工艺 · 质量',brief:'层高、线宽、精度与表面的成形方式。'},
  {id:'strength',domain:'process',name:'模型强度',parent:'工艺 · 强度',brief:'剖开模型，看清外壳、顶面和内部骨架。'},
  {id:'speed',domain:'process',name:'打印速度',parent:'工艺 · 速度',brief:'比较不同走线的速度和加速度。'},
  {id:'support',domain:'process',name:'支撑设置',parent:'工艺 · 支撑',brief:'看看临时支架怎样托住悬空的结构。'},
  {id:'adhesion',domain:'process',name:'其他工艺',parent:'工艺 · 其他',brief:'查看热床粘接与其他打印选项。'},
];

export const domainFor = id => domains.find(domain => domain.id === id);
export const groupsFor = domainId => groups.filter(group => group.domain === domainId);
