// Verified against the v02.09.02.62 PrintConfig.cpp, GUI/Tab.cpp and zh_CN catalog.
import { initialTargetSpeed, volumeLimits, volumeObservation } from './volumeExample.js';

export const additionalLessons = [
  {
    id: 'fan', group: 'cooling', name: '最大部件风扇速度', english: 'Max fan speed threshold',
    keys: ['fan_max_speed'], aliases: ['最大风扇速度阈值', '最大风扇转速', '部件冷却风扇', '风量', '散热', 'fan speed'],
    path: ['耗材丝设置', '冷却模式', '部件冷却风扇', '最大风扇速度阈值', '风扇速度'],
    meaning: '喷嘴在小尖塔上绕完一层很快。上一层还软着，再往上铺就容易变形。部件风扇会按每层预计耗时调节风量，这个百分比是短耗时层自动冷却用的最高档。',
    when: '小柱顶部发软时，先看这些层实际用了多少风。首几层另有风速规则，悬垂强制冷却也有自己的档位。提高这里的上限，只有在自动风速碰到上限时变化才明显；风太强还可能影响层间结合。',
    experiment: '用同一座逐渐变细的小塔切片，保留材料允许的风量范围。让最小风速不高于对照组最低档，固定层时间阈值，观察首层风速过渡结束后的直壁。每次只改最大风速，在风扇速度预览中对照同一高度。',
    choices: [
      { label: '40%', note: '短层触发最高档时读数应接近 40%。记录这一段的位置，实物可观察尖端是否发软。' },
      { label: '70%', note: '看同一段短层的风速是否增加，并比较宽底长耗时层是否也受影响。' },
      { label: '100%', note: '看哪些层真的达到满速。若材料预设不适合强风，仅比较切片；实物还需检查层间结合。' },
    ],
  },
  {
    id: 'volume', group: 'filament', name: '最大体积速度', english: 'Max volumetric speed',
    keys: ['filament_max_volumetric_speed', 'filament_adaptive_volumetric_speed'], aliases: ['最大体积流量', '体积速度限制', '体积流速', '熔料上限', 'MVS', 'mm³/s', 'mm3/s', '自适应', '自适应流量', '自适应体积速度', 'Adaptive volumetric speed'],
    path: ['耗材丝设置', '耗材丝', '体积速度限制', '最大体积速度'],
    meaning: '它给切片器设定每秒允许规划的挤出体积。线条越宽、层越厚，同样速度所需的流量越大。需要量超过上限时，切片器会降低走线速度。短路径还可能受加速度和冷却减速影响。',
    when: '低速出丝正常、只有高速长直线变薄或断线时，先看该处的速度和体积流量。以匹配耗材与喷嘴的预设为起点，用当前材料、喷嘴和打印温度做最大体积速度校准，从较低流量逐步增加，观察线条连续性与层间结合。把上限留在可稳定重复的范围内，并给首次出现缺陷的流量留余量。',
    experiment: '复制耗材预设并切一个长方盒。在同一层找一段长直线，固定线宽、层高、工艺速度和温度，仅改体积流量上限，检查预览中的速度和体积流量。如果还想隔离自适应的影响，再单独切换该项。切片预览显示的是计划值，熔料能力靠实物验证。',
    related: 'flowRatio',
    choices: volumeLimits.map(value => ({
      label: `${value} mm³/s`,
      note: volumeObservation(value, initialTargetSpeed, false),
    })),
  },
  {
    id: 'gap', group: 'support', name: '支撑顶部 Z 距离', english: 'Top Z distance',
    keys: ['support_top_z_distance'], aliases: ['顶部Z距离', '支撑顶部Z间隙', '支撑间隙', '接触面距离', '支撑难拆', 'top contact Z distance'],
    path: ['工艺', '支撑', '高级', '顶部Z距离'],
    meaning: '支撑顶端与模型下表面之间留有一条竖向缝隙。缝小，刚挤出的线容易得到托举，也容易粘住支撑；缝大，拆除通常比较轻松，但底面容易下垂。',
    when: '用同种材料做模型和支撑时，若拆除会撕伤底面，或悬空底面的线明显垂下，可以对照这个间隙。它只作用在支撑顶部有模型的区域，实际可见间隙还受模型、层高和支撑分层方式影响。',
    experiment: '选一个水平悬臂，开启自动支撑并检查底下确实生成了顶部接触面。用同种材料，固定 0.10 mm 层高、朝向、接触面层数和线距。侧视逐层看最后一层支撑与第一层模型的位置，打印小样后同时比较底面和拆除手感。',
    choices: [
      { label: '0.1 mm', note: '支撑离底面较近，检查底部线条能否平整，以及拆除时会不会扯下模型表层。' },
      { label: '0.2 mm', note: '在相同位置对照切片分层，并留意拆除手感与底面垂线是否同时改变。' },
      { label: '0.3 mm', note: '支撑离底面较远，重点看首条悬空线落在哪里。更容易分离时，底面也可能更粗糙。' },
    ],
  },
];
