// Probe T1-9: R5400's "the look is a copy" check against spectator-dead.mjs `tokenLookOf` and a mutant without
// deepClone. The stand-in token's toObject already deep-clones (as in the test), so both pass the check.
const deepClone = o => structuredClone(o);
const TOKEN_LOOK = ["width", "height", "texture", "rotation", "alpha", "ring", "lockRotation"];
const real = doc => { if (!doc) return {}; const d = typeof doc.toObject === "function" ? doc.toObject() : doc; const l = {}; for (const k of TOKEN_LOOK) if (d?.[k] !== undefined) l[k] = deepClone(d[k]); return l; };
const mutant = doc => { if (!doc) return {}; const d = typeof doc.toObject === "function" ? doc.toObject() : doc; const l = {}; for (const k of TOKEN_LOOK) if (d?.[k] !== undefined) l[k] = d[k]; return l; };
for (const [name, fn] of [["real", real], ["mutant (no deepClone)", mutant]]) {
    const source = { texture: { src: "a", scaleX: 1.4 }, ring: { subject: { scale: 1.1 } }, width: 2 };
    const look = fn({ toObject: () => deepClone(source) });
    look.texture.scaleX = 9; look.ring.subject.scale = 9;
    const testCheck = source.texture.scaleX === 1.4 && source.ring.subject.scale === 1.1;
    const plainSrc = { width: 1, texture: { src: "p", scaleX: 0.8 } };
    const plain = fn(plainSrc); plain.texture.scaleX = 9;
    console.log(name, "- R5400's copy check:", testCheck, "| a token with no toObject left unchanged:", plainSrc.texture.scaleX === 0.8);
}
