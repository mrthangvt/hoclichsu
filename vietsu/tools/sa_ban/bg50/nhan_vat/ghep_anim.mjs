// Chép động tác (animation) của glb chỉ-khung (vd dien-bien-phu/models/dongtac_moi.glb) sang glb có khung cùng tên nút
// node ghep_anim.mjs <goc.glb> <dong_tac.glb> <ra.glb>   (cả hai đã bỏ nén Draco/meshopt)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const [goc, dt, ra] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const A = await io.read(goc), B = await io.read(dt);
const nut = new Map(A.getRoot().listNodes().map(n => [n.getName(), n]));
const buf = A.getRoot().listBuffers()[0];
const sao = acc => A.createAccessor(acc.getName()).setType(acc.getType()).setArray(acc.getArray().slice()).setBuffer(buf);
let n = 0;
for (const an of B.getRoot().listAnimations()) {
  const m = A.createAnimation(an.getName()); const sm = new Map();
  for (const ch of an.listChannels()) {
    const t = nut.get(ch.getTargetNode()?.getName()); if (!t) continue;
    const s = ch.getSampler(); let s2 = sm.get(s);
    if (!s2) { s2 = A.createAnimationSampler().setInput(sao(s.getInput())).setOutput(sao(s.getOutput())).setInterpolation(s.getInterpolation()); m.addSampler(s2); sm.set(s, s2); }
    m.addChannel(A.createAnimationChannel().setTargetNode(t).setTargetPath(ch.getTargetPath()).setSampler(s2));
  }
  n++;
}
await io.write(ra, A); console.log('ghép', n, 'động tác →', ra);
