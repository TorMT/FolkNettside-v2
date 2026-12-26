import test from "node:test";
import assert from "node:assert/strict";
import {parseSmiles,layoutMolecule,smilesToMolfile,relayoutMolfile} from "../src/tools/chem-smiles.js";
import {chemImportFormat} from "../src/tools/chem-editor-core.js";

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

test("SMILES gives the right atoms and double bonds",()=>{
  for(const [smiles,atoms,doubles] of [["CCO",3,0],["CC(=O)Oc1ccccc1C(=O)O",13,5],["c1ccc2ccccc2c1",10,5],["Cn1cnc2c1c(=O)n(C)c(=O)n2C",14,4],["c1cc[nH]c1",5,2],["C[N+](=O)[O-]",4,1]]){
    const molecule=parseSmiles(smiles);
    assert.equal(molecule.atoms.length,atoms,smiles);
    assert.equal(molecule.bonds.filter(b=>b.order===2).length,doubles,smiles);
  }
});

test("invalid SMILES is refused",()=>{
  for(const smiles of ["","xx","C(","C1CC","C==C","[Zz]","c1cccc1"])assert.throws(()=>parseSmiles(smiles),Error,smiles);
});

test("layout keeps atoms apart and bond lengths even",()=>{
  for(const smiles of ["CC(=O)Oc1ccccc1C(=O)O","c1ccc2ccccc2c1","CC(C)(C)C","C1CC2CCC1C2","C1CCC2(CC1)CCCC2"]){
    const {atoms,bonds}=parseSmiles(smiles),points=layoutMolecule(atoms.length,bonds);
    for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)assert.ok(distance(points[i],points[j])>0.7,smiles);
    for(const {a,b} of bonds)assert.ok(Math.abs(distance(points[a],points[b])-1)<0.2,smiles);
  }
});

test("molfile carries charges and can be laid out again",()=>{
  const {molfile}=smilesToMolfile("[Na+].[O-]c1ccccc1");
  assert.match(molfile,/M {2}CHG {2}1 {3}1 {3}1/);
  const again=relayoutMolfile(molfile);
  assert.equal(again.molfile.split("\n").length,molfile.split("\n").length);
});

test("clean-up leaves wedge bonds alone",()=>{
  const molfile=["","","","  2  1  0  0  0  0  0  0  0  0999 V2000",
    "    0.0000    0.0000    0.0000 C   0  0","    1.0000    0.0000    0.0000 C   0  0","  1  2  1  1  0  0","M  END"].join("\n");
  assert.deepEqual(relayoutMolfile(molfile),{stereo:true});
});

test("file names decide the import format",()=>{
  assert.equal(chemImportFormat("a.SDF",""),"sd");
  assert.equal(chemImportFormat("a.mol",""),"mol");
  assert.equal(chemImportFormat("a.smiles",""),"smi");
  assert.equal(chemImportFormat("a.txt","CCO"),"smi");
  assert.equal(chemImportFormat("a.txt","...\nM  END"),"mol");
});
