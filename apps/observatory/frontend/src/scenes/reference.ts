// NASA NSSDCA Planetary Fact Sheet (metric). Radii are half the published diameters.
// Negative rotation values denote retrograde rotation. Lunar distance and period are geocentric.
export const bodies = [
 {name:'Sun',radius:696340,distance:0,days:0,hours:609.12,color:'#ffbd59',r:1.32,orbit:0},
 {name:'Mercury',radius:2439.5,distance:57.9,days:88,hours:1407.6,color:'#a29486',r:.17,orbit:2.2},
 {name:'Venus',radius:6052,distance:108.2,days:224.7,hours:-5832.5,color:'#eeac6c',r:.27,orbit:3.3},
 {name:'Earth',radius:6378,distance:149.6,days:365.2,hours:23.9,color:'#4ab7f4',r:.32,orbit:4.5},
 {name:'Mars',radius:3396,distance:228,days:687,hours:24.6,color:'#e27c59',r:.23,orbit:5.8},
 {name:'Jupiter',radius:71492,distance:778.5,days:4331,hours:9.9,color:'#e6af86',r:.77,orbit:7.5},
 {name:'Saturn',radius:60268,distance:1432,days:10747,hours:10.7,color:'#ecd397',r:.64,orbit:9.8},
 {name:'Uranus',radius:25559,distance:2867,days:30589,hours:-17.2,color:'#a2e7e8',r:.46,orbit:12.2},
 {name:'Neptune',radius:24764,distance:4515,days:59800,hours:16.1,color:'#587deb',r:.44,orbit:14.7},
 {name:'Moon',radius:1737.5,distance:.384,days:27.3,hours:655.7,color:'#c4c7ce',r:.10,orbit:.62},
] as const;
export const referenceUrl='https://nssdc.gsfc.nasa.gov/planetary/factsheet/';
