// The two second stages as loose parts: origin at the mouthpiece bite, the mouthpiece towards -z and
// the front towards +z. +x is the diver's left when it is in the mouth, so the hose leaves towards -x.
import {merge, sweep, tube, lathe, puck, box} from "./body-lib.mjs";

export function secondStage() {
  const Z = [0, 0, 1];
  const mouthpiece = [
    sweep([[0, 0, -.004], [0, 0, .02]], {rx: [.021, .016], ry: [.011, .012], power: .8, segments: 6, radial: 24, cap: .25}),
    sweep([[-.022, -.002, -.008], [-.012, 0, .001], [.012, 0, .001], [.022, -.002, -.008]], {rx: [.0045, .005, .0045], segments: 16, radial: 10}),
    puck(.0145, .016, [0, 0, .022], Z, .004)
  ];
  const can = puck(.033, .032, [0, -.002, .043], Z, .011, 40);
  const tee = [
    sweep([[-.038, -.028, .04], [-.016, -.032, .036], [0, -.028, .034], [.016, -.032, .036], [.038, -.028, .04]], {rx: [.008, .012, .014, .012, .008], segments: 20, radial: 14}),
    puck(.012, .034, [-.041, -.002, .04], [1, 0, 0], .004)
  ];
  return {
    body: merge([mouthpiece, can, tee, puck(.036, .007, [0, -.002, .061], Z, .003, 40)]),
    cover: merge([puck(.0285, .012, [0, -.002, .067], Z, .005, 40), puck(.012, .008, [0, -.002, .074], Z, .003)]),
    hose: [-.058, -.002, .04]
  };
}
