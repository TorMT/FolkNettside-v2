import test from "node:test";
import assert from "node:assert/strict";
import {holtropMennen} from "../src/resistance/holtrop.js";

// The numerical example in Holtrop & Mennen (1982): L 205 m, 25 knots.
test("Holtrop-Mennen gives the published worked example",()=>{
  const r=holtropMennen({
    length:205,breadth:32,draft:10,volume:37500,lcb:-.75,prismaticCoefficient:.5833,
    midshipCoefficient:.98,waterplaneCoefficient:.75,wettedSurface:7381.45,speed:25*.514444,
    transomArea:16,bulbArea:20,bulbHeight:4,appendageArea:50,appendageFactor:1.5,sternShape:10
  });
  const close=(value,expected,tolerance)=>assert.ok(Math.abs(value-expected)<=tolerance,`${value} != ${expected}`);
  close(r.froude,.2868,.0002);
  close(r.cf,.001390,.000002);
  close(r.formFactor,1.156,.001);
  close(r.friction/1000,869.63,1);
  close(r.appendage/1000,8.83,.05);
  close(r.wave/1000,557.11,2);
  close(r.bulb/1000,.049,.002);
  close(r.transom/1000,0,.001);
  close(r.correlation/1000,221.98,.5);
  close(r.total/1000,1793.26,3);
});
