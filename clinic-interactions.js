export const distanceOnStage = (x,y,px,py) => Math.hypot((x-px)*.8,y-py);

export function sampleTrail(points) {
  const trail = [{x:points[0][0],y:points[0][1],marker:0}];
  const density = 16;
  for (let i=1;i<points.length;i++) {
    const [ax,ay] = points[i-1];
    const [bx,by] = points[i];
    const [px,py] = points[i-2] ?? points[i-1];
    const [nx,ny] = points[i+1] ?? points[i];
    const c1 = [ax+(bx-px)*.15,ay+(by-py)*.15];
    const c2 = [bx-(nx-ax)*.15,by-(ny-ay)*.15];
    for (let step=1;step<=density;step++) {
      const t=step/density;
      const a=1-t;
      const along=(start,one,two,end) => a**3*start+3*a*a*t*one+3*a*t*t*two+t**3*end;
      trail.push({x:along(ax,c1[0],c2[0],bx),y:along(ay,c1[1],c2[1],by),marker:step===density ? i : i-1});
    }
  }
  return trail;
}

export function tracePosition(trail,current,x,y) {
  let best=current;
  let gap=6.3;
  for (let i=current;i<Math.min(trail.length,current+20);i++) {
    const point=trail[i];
    const distance=distanceOnStage(point.x,point.y,x,y);
    if (distance<gap) {
      best=i;
      gap=distance;
    }
  }
  return best;
}

export function wipeMovement(from,to,spots,coverage) {
  const length=distanceOnStage(...from,...to);
  if (!length) return [];
  const deltas=[];
  const steps=Math.min(20,Math.ceil(length/1.7));
  for (let i=0;i<spots.length;i++) {
    const prior=coverage.get(i) ?? 0;
    if (prior>=1) continue;
    let amount=prior;
    for (let k=0;k<=steps;k++) {
      const t=k/steps;
      const x=from[0]+(to[0]-from[0])*t;
      const y=from[1]+(to[1]-from[1])*t;
      const gap=distanceOnStage(x,y,...spots[i]);
      if (gap<6.6) amount=Math.min(1,amount+(1-gap/7)*.21);
    }
    if (amount>prior) deltas.push({index:i,amount});
  }
  return deltas;
}
